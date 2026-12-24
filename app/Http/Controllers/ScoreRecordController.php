<?php

namespace App\Http\Controllers;

use App\Services\ScoreCalculator;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class ScoreRecordController extends Controller
{
    private function allowedClassIds(Request $request)
    {
        $user = $request->user();
        abort_unless(in_array($user->role, ['advisor', 'admin']), 403);

        if ($user->role === 'admin') {
            return DB::table('classes')->pluck('id');
        }

        return DB::table('advisor_classes')
            ->where('advisor_id', $user->id)
            ->pluck('class_id');
    }

    public function index(Request $request)
    {
        $classIds = $this->allowedClassIds($request);
        $availableTerms = ScoreCalculator::availableTerms();
        $term = $request->input('term') ?: config('app.academic_term');

        if (!in_array($term, $availableTerms, true)) {
            $term = ScoreCalculator::activeTerm();
        }
        $students = DB::table('users')
            ->leftJoin('classes', 'classes.id', '=', 'users.class_id')
            ->whereIn('users.role', ['student', 'class_rep'])
            ->whereIn('users.class_id', $classIds)
            ->select('users.id', 'users.account_no', 'users.name', 'classes.name as class_name')
            ->orderBy('classes.name')
            ->orderBy('users.account_no')
            ->get();

        $studentIds = $students->pluck('id');

        $baseScores = DB::table('base_scores')
            ->join('users', 'users.id', '=', 'base_scores.student_id')
            ->whereIn('base_scores.student_id', $studentIds)
            ->where('base_scores.academic_term', $term)
            ->select('base_scores.*', 'users.name as student_name', 'users.account_no')
            ->orderByDesc('base_scores.updated_at')
            ->get();

        $deductions = DB::table('disciplinary_deductions')
            ->join('users', 'users.id', '=', 'disciplinary_deductions.student_id')
            ->join('eval_categories', 'eval_categories.id', '=', 'disciplinary_deductions.category_id')
            ->whereIn('disciplinary_deductions.student_id', $studentIds)
            ->where('disciplinary_deductions.academic_term', $term)
            ->select(
                'disciplinary_deductions.*',
                'users.name as student_name',
                'users.account_no',
                'eval_categories.name as category_name'
            )
            ->orderByDesc('disciplinary_deductions.created_at')
            ->get();

        $deductionCategories = DB::table('eval_categories')
            ->where('type', 'deduction')
            ->where('is_active', true)
            ->get();

        return Inertia::render('Scores/Index', [
            'term' => $term,
            'students' => $students,
            'baseScores' => $baseScores,
            'deductions' => $deductions,
            'deductionCategories' => $deductionCategories,
            'availableTerms' => $availableTerms,
        ]);
    }

    public function storeBaseScore(Request $request)
    {
        $classIds = $this->allowedClassIds($request);
        $data = $request->validate([
            'student_id' => 'required|exists:users,id',
            'score' => 'required|numeric|min:0|max:100',
        ]);

        $studentClassId = DB::table('users')->where('id', $data['student_id'])->value('class_id');
        abort_unless($classIds->contains($studentClassId), 403);

        $term = ScoreCalculator::activeTerm();

        DB::table('base_scores')->updateOrInsert(
            ['student_id' => $data['student_id'], 'academic_term' => $term],
            [
                'score' => $data['score'],
                'recorded_by' => $request->user()->id,
                'updated_at' => now(),
                'created_at' => now(),
            ]
        );

        ScoreCalculator::recalculate((int) $data['student_id'], $term);

        return back()->with('success', 'Base score saved and rankings recalculated.');
    }

    public function storeDeduction(Request $request)
    {
        $classIds = $this->allowedClassIds($request);
        $data = $request->validate([
            'student_id' => 'required|exists:users,id',
            'category_id' => [
                'required',
                Rule::exists('eval_categories', 'id')
                    ->where('type', 'deduction')
                    ->where('is_active', true),
            ],
            'reason' => 'required|string|max:500',
            'deduction_points' => 'required|numeric|min:0.5|max:100',
            'incident_date' => 'nullable|date',
        ]);

        $studentClassId = DB::table('users')->where('id', $data['student_id'])->value('class_id');
        abort_unless($classIds->contains($studentClassId), 403);

        $term = ScoreCalculator::activeTerm();

        DB::table('disciplinary_deductions')->insert([
            'student_id' => $data['student_id'],
            'category_id' => $data['category_id'],
            'academic_term' => $term,
            'reason' => $data['reason'],
            'deduction_points' => $data['deduction_points'],
            'incident_date' => $data['incident_date'] ?? null,
            'recorded_by' => $request->user()->id,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        ScoreCalculator::recalculate((int) $data['student_id'], $term);

        return back()->with('success', 'Disciplinary deduction recorded and rankings recalculated.');
    }
}
