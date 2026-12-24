<?php

namespace App\Http\Controllers;

use App\Services\ScoreCalculator;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;

class RankingController extends Controller
{
    private function scopedQuery(Request $request, string $term)
    {
        $user = $request->user();

        $query = DB::table('eval_summaries')
            ->join('users', 'users.id', '=', 'eval_summaries.student_id')
            ->join('classes', 'classes.id', '=', 'users.class_id')
            ->join('majors', 'majors.id', '=', 'classes.major_id')
            ->where('eval_summaries.academic_term', $term)
            ->select(
                'eval_summaries.*',
                'users.account_no',
                'users.name as student_name',
                'users.class_id',
                'classes.name as class_name',
                'classes.major_id',
                'majors.name as major_name',
                'majors.code as major_code'
            );

        if ($user->role === 'advisor') {
            $classIds = DB::table('advisor_classes')
                ->where('advisor_id', $user->id)
                ->pluck('class_id');
            $query->whereIn('users.class_id', $classIds);
        } elseif (in_array($user->role, ['student', 'class_rep'])) {
            $query->where('users.class_id', $user->class_id);
        }

        if ($request->filled('class_id')) {
            $query->where('users.class_id', $request->integer('class_id'));
        }
        if ($request->filled('major_id')) {
            $query->where('classes.major_id', $request->integer('major_id'));
        }
        if ($request->filled('search')) {
            $search = trim((string) $request->input('search'));
            $query->where(function ($q) use ($search) {
                $q->where('users.name', 'ilike', "%{$search}%")
                    ->orWhere('users.account_no', 'ilike', "%{$search}%");
            });
        }

        return $query->orderByDesc('eval_summaries.final_score');
    }

    public function index(Request $request)
    {
        $availableTerms = ScoreCalculator::availableTerms();
        $term = $request->input('term') ?: ScoreCalculator::activeTerm();

        if (!in_array($term, $availableTerms, true)) {
            $term = ScoreCalculator::activeTerm();
        }

        $user = $request->user();

        $rankings = $this->scopedQuery($request, $term)->get();

        return Inertia::render('Rankings/Index', [
            'term' => $term,
            'userRole' => $user->role,
            'rankings' => $rankings,
            'classes' => DB::table('classes')->orderBy('name')->get(),
            'majors' => DB::table('majors')->orderBy('code')->get(),
            'filters' => $request->only('term', 'class_id', 'major_id', 'search'),
            'availableTerms' => $availableTerms,
        ]);
    }

    public function recalculate(Request $request)
    {
        $user = $request->user();
        $availableTerms = ScoreCalculator::availableTerms();
        $term = $request->input('term') ?: ScoreCalculator::activeTerm();

        if (!in_array($term, $availableTerms, true)) {
            $term = ScoreCalculator::activeTerm();
        }
        abort_unless(
            in_array($user->role, ['advisor', 'admin']),
            403
        );

        $classIds = $user->role === 'advisor'
            ? DB::table('advisor_classes')
            ->where('advisor_id', $user->id)
            ->pluck('class_id')
            ->all()
            : null;

        ScoreCalculator::recalculateAll($term, $classIds);
        return back()->with(
            'success',
            'All rankings recalculated successfully.'
        );
    }

    public function exportClass(Request $request)
    {
        abort_unless(in_array($request->user()->role, ['advisor', 'admin']), 403);

        $availableTerms = ScoreCalculator::availableTerms();
        $term = $request->input('term') ?: ScoreCalculator::activeTerm();

        if (!in_array($term, $availableTerms, true)) {
            $term = ScoreCalculator::activeTerm();
        }

        $rows = $this->scopedQuery($request, $term)->get();

        $spreadsheet = new Spreadsheet();
        $sheet = $spreadsheet->getActiveSheet();
        $sheet->setTitle('Class Rankings');

        $headers = ['Class Rank', 'Major Rank', 'Account No', 'Student Name', 'Class', 'Major', 'Base Score', 'Bonus', 'Deduction', 'Final Score'];
        $sheet->fromArray($headers, null, 'A1');
        $sheet->getStyle('A1:J1')->getFont()->setBold(true);

        $line = 2;
        foreach ($rows as $row) {
            $sheet->fromArray([
                $row->class_rank,
                $row->major_rank,
                $row->account_no,
                $row->student_name,
                $row->class_name,
                $row->major_name,
                (float) $row->base_score,
                (float) $row->total_bonus,
                (float) $row->total_deduction,
                (float) $row->final_score,
            ], null, "A{$line}");
            $line++;
        }

        foreach (range('A', 'J') as $col) {
            $sheet->getColumnDimension($col)->setAutoSize(true);
        }

        $filename = "evalusys_rankings_{$term}.xlsx";
        return response()->streamDownload(function () use ($spreadsheet) {
            (new Xlsx($spreadsheet))->save('php://output');
        }, $filename, [
            'Content-Type' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        ]);
    }

    public function exportStudent(Request $request, int $studentId)
    {
        $user = $request->user();
        abort_unless(in_array($user->role, ['advisor', 'admin']) || $user->id === $studentId, 403);

        $availableTerms = ScoreCalculator::availableTerms();
        $term = $request->input('term') ?: ScoreCalculator::activeTerm();

        if (!in_array($term, $availableTerms, true)) {
            $term = ScoreCalculator::activeTerm();
        }
        $student = DB::table('users')
            ->leftJoin('classes', 'classes.id', '=', 'users.class_id')
            ->where('users.id', $studentId)
            ->select('users.*', 'classes.name as class_name')
            ->firstOrFail();

        if ($user->role === 'advisor') {
            $assigned = DB::table('advisor_classes')
                ->where('advisor_id', $user->id)
                ->pluck('class_id');
            abort_unless($assigned->contains($student->class_id), 403);
        }

        $summary = DB::table('eval_summaries')
            ->where('student_id', $studentId)
            ->where('academic_term', $term)
            ->first();

        $bonuses = DB::table('bonus_applications')
            ->join('eval_categories', 'eval_categories.id', '=', 'bonus_applications.category_id')
            ->where('bonus_applications.student_id', $studentId)
            ->where('bonus_applications.academic_term', $term)
            ->where('bonus_applications.status', 'approved')
            ->select('bonus_applications.title', 'eval_categories.name as category', 'bonus_applications.approved_points')
            ->get();

        $deductions = DB::table('disciplinary_deductions')
            ->where('student_id', $studentId)
            ->where('academic_term', $term)
            ->select('reason', 'deduction_points', 'incident_date')
            ->get();

        $spreadsheet = new Spreadsheet();
        $sheet = $spreadsheet->getActiveSheet();
        $sheet->setTitle('Student Report');

        $sheet->fromArray([
            ['Student Comprehensive Evaluation Report'],
            ['Name', $student->name],
            ['Account No', $student->account_no],
            ['Class', $student->class_name ?? '—'],
            ['Academic Term', $term],
            [''],
            ['Base Score', (float) ($summary->base_score ?? 0)],
            ['Approved Bonus', (float) ($summary->total_bonus ?? 0)],
            ['Total Deductions', (float) ($summary->total_deduction ?? 0)],
            ['Final Score', (float) ($summary->final_score ?? 0)],
            ['Class Rank', $summary->class_rank ?? '—'],
            ['Major Rank', $summary->major_rank ?? '—'],
            [''],
            ['Approved Bonus Applications', 'Category', 'Approved Points'],
        ], null, 'A1');

        $line = 15;
        foreach ($bonuses as $b) {
            $sheet->fromArray([$b->title, $b->category, (float) $b->approved_points], null, "A{$line}");
            $line++;
        }

        $line += 1;
        $sheet->fromArray(['Disciplinary Deductions', 'Incident Date', 'Deduction Points'], null, "A{$line}");
        $sheet->getStyle("A{$line}:C{$line}")->getFont()->setBold(true);
        $line++;

        foreach ($deductions as $d) {
            $sheet->fromArray([$d->reason, $d->incident_date ?? '—', (float) $d->deduction_points], null, "A{$line}");
            $line++;
        }

        $sheet->getStyle('A1')->getFont()->setBold(true)->setSize(14);
        $sheet->getStyle('A14:C14')->getFont()->setBold(true);
        foreach (range('A', 'C') as $col) {
            $sheet->getColumnDimension($col)->setAutoSize(true);
        }

        $filename = "evalusys_report_{$student->account_no}_{$term}.xlsx";
        return response()->streamDownload(function () use ($spreadsheet) {
            (new Xlsx($spreadsheet))->save('php://output');
        }, $filename, [
            'Content-Type' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        ]);
    }
}
