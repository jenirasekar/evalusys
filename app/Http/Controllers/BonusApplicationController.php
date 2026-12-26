<?php

namespace App\Http\Controllers;

use App\Models\BonusApplication;
use App\Models\ApplicationAttachment;
use App\Services\ScoreCalculator;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class BonusApplicationController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        $availableTerms = ScoreCalculator::availableTerms();

        $term = $request->input('term') ?: ScoreCalculator::activeTerm();

        if ($term !== 'all' && !in_array($term, $availableTerms, true)) {
            $term = ScoreCalculator::activeTerm();
        }

        $search = trim((string) $request->input('search', ''));
        $status = trim((string) $request->input('status', ''));
        $categoryId = trim((string) $request->input('category_id', ''));

        $applyFilters = function ($query) use ($term, $search, $status, $categoryId) {
            if ($term !== 'all') {
                $query->where('academic_term', $term);
            }
            if ($status !== '' && $status !== 'all') {
                $query->where('status', $status);
            }
            if ($categoryId !== '') {
                $query->where('category_id', $categoryId);
            }
            if ($search !== '') {
                $query->where(function ($q) use ($search) {
                    $q->where('title', 'ilike', "%{$search}%")
                        ->orWhere('description', 'ilike', "%{$search}%")
                        ->orWhereHas('student', function ($sq) use ($search) {
                            $sq->where('name', 'ilike', "%{$search}%")
                                ->orWhere('account_no', 'ilike', "%{$search}%");
                        });
                });
            }
            return $query;
        };

        $applicationsQuery = BonusApplication::with([
            'student:id,name,account_no,class_id',
            'category:id,name',
            'attachments',
            'reviews'
        ]);

        $myApplications = [];
        if (in_array($user->role, ['student', 'class_rep'])) {
            $myApplications = $applyFilters(
                (clone $applicationsQuery)->where('student_id', $user->id)
            )->latest()->get();
        }

        $reviewQueue = [];
        if ($user->role === 'class_rep') {
            $reviewQuery = $applyFilters(
                (clone $applicationsQuery)->whereHas('student', function ($q) use ($user) {
                    $q->where('class_id', $user->class_id);
                })
            );

            if ($status === '') {
                $reviewQuery->where('status', 'pending_first_tier');
            }

            $reviewQueue = $reviewQuery->latest()->get();
        } elseif ($user->role === 'advisor') {
            $classIds = DB::table('advisor_classes')
                ->where('advisor_id', $user->id)
                ->pluck('class_id');

            $reviewQuery = $applyFilters(
                (clone $applicationsQuery)->whereHas('student', function ($q) use ($classIds) {
                    $q->whereIn('class_id', $classIds);
                })
            );

            if ($status === '') {
                $reviewQuery->where('status', 'pending_second_tier');
            }

            $reviewQueue = $reviewQuery->latest()->get();
        } elseif ($user->role === 'admin') {
            $reviewQueue = $applyFilters(
                clone $applicationsQuery
            )->latest()->get();
        }

        $summaryTerm = $term === 'all'
            ? ScoreCalculator::activeTerm()
            : $term;
        $summary = DB::table('eval_summaries')
            ->where('student_id', $user->id)
            ->where('academic_term', $summaryTerm)
            ->first();

        $bonusBreakdown = DB::table('bonus_applications')
            ->join(
                'eval_categories',
                'eval_categories.id',
                '=',
                'bonus_applications.category_id'
            )
            ->where('bonus_applications.student_id', $user->id)
            ->where('bonus_applications.academic_term', $summaryTerm)
            ->where('bonus_applications.status', 'approved')
            ->where('eval_categories.type', 'bonus')
            ->select(
                'eval_categories.id as category_id',
                'eval_categories.name as category_name',
                'eval_categories.max_points',
                DB::raw('SUM(bonus_applications.approved_points) as raw_points')
            )
            ->groupBy(
                'eval_categories.id',
                'eval_categories.name',
                'eval_categories.max_points'
            )
            ->orderBy('eval_categories.name')
            ->get()
            ->map(function ($category) {
                $rawPoints = (float) $category->raw_points;

                $cap = $category->max_points !== null
                    ? (float) $category->max_points
                    : null;

                $category->raw_points = $rawPoints;
                $category->counted_points = $cap !== null
                    ? min($rawPoints, $cap)
                    : $rawPoints;

                return $category;
            });

        return Inertia::render('Dashboard', [
            'userRole' => $user->role,
            'term' => $term,
            'availableTerms' => $availableTerms,
            'filters' => [
                'term' => $term,
                'search' => $search,
                'status' => $status,
                'category_id' => $categoryId,
            ],
            'categories' => DB::table('eval_categories')->where('type', 'bonus')->get(),
            'rules' => DB::table('scoring_rules')->where('is_active', true)->get(),
            'myApplications' => $myApplications,
            'reviewQueue' => $reviewQueue,
            'summary' => $summary,
            'bonusBreakdown' => $bonusBreakdown,
        ]);
    }

    public function store(Request $request)
    {
        $user = $request->user();
        abort_unless(in_array($user->role, ['student', 'class_rep']), 403);

        $data = $request->validate([
            'category_id' => 'required|exists:eval_categories,id',
            'rule_id' => 'nullable|exists:scoring_rules,id',
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'requested_points' => 'required|numeric|min:0.5|max:50',
            'attachment' => 'nullable|file|max:5120',
        ]);

        $app = BonusApplication::create([
            'student_id' => $user->id,
            'category_id' => $data['category_id'],
            'rule_id' => $data['rule_id'] ?? null,
            'academic_term' => ScoreCalculator::activeTerm(),
            'title' => $data['title'],
            'description' => $data['description'] ?? null,
            'requested_points' => $data['requested_points'],
            'status' => 'pending_first_tier',
        ]);

        if ($request->hasFile('attachment')) {
            $file = $request->file('attachment');
            $path = $file->store('proofs', 'public');
            ApplicationAttachment::create([
                'application_id' => $app->id,
                'file_path' => $path,
                'original_name' => $file->getClientOriginalName(),
                'mime_type' => $file->getClientMimeType(),
                'file_size' => $file->getSize(),
            ]);
        }

        return back()->with('success', 'Application submitted for first-tier review.');
    }


    public function firstTierReview(Request $request, BonusApplication $application)
    {
        $user = $request->user();

        abort_unless($user->role === 'class_rep', 403);
        abort_unless($application->student->class_id === $user->class_id, 403);
        abort_unless(
            $application->status === 'pending_first_tier',
            422,
            'Application is not awaiting first-tier review.'
        );

        $data = $request->validate([
            'decision' => 'required|in:approve,return,reject',
            'comment' => 'nullable|string|max:1000',
        ]);

        $statusMap = [
            'approve' => 'pending_second_tier',
            'return' => 'returned',
            'reject' => 'rejected',
        ];

        DB::transaction(function () use ($application, $user, $data, $statusMap) {
            $reviewedAt = now();

            // Update the application's current review status.
            $application->update([
                'status' => $statusMap[$data['decision']],
                'first_tier_reviewer_id' => $user->id,
                'first_tier_comment' => $data['comment'] ?? null,
                'first_tier_reviewed_at' => $reviewedAt,
            ]);

            // Append a permanent review history record.
            DB::table('application_reviews')->insert([
                'application_id' => $application->id,
                'reviewer_id' => $user->id,
                'reviewer_role' => 'class_rep',
                'decision' => $data['decision'],
                'comment' => $data['comment'] ?? null,
                'reviewed_at' => $reviewedAt,
                'created_at' => $reviewedAt,
                'updated_at' => $reviewedAt,
            ]);
        });

        return back()->with('success', 'Application reviewed successfully.');
    }



    public function secondTierReview(Request $request, BonusApplication $application)
    {
        $user = $request->user();

        abort_unless($user->role === 'advisor', 403);

        $assignedClassIds = DB::table('advisor_classes')
            ->where('advisor_id', $user->id)
            ->pluck('class_id');

        abort_unless(
            $assignedClassIds->contains($application->student->class_id),
            403
        );

        abort_unless(
            $application->status === 'pending_second_tier',
            422,
            'Application is not awaiting second-tier review.'
        );

        $data = $request->validate([
            'decision' => 'required|in:approve,return,reject',
            'approved_points' => 'required_if:decision,approve|nullable|numeric|min:0|max:50',
            'comment' => 'nullable|string|max:1000',
        ]);

        $statusMap = [
            'approve' => 'approved',
            'return' => 'returned',
            'reject' => 'rejected',
        ];

        DB::transaction(function () use ($application, $user, $data, $statusMap) {
            $reviewedAt = now();

            // Update the application's current status.
            $application->update([
                'status' => $statusMap[$data['decision']],
                'approved_points' => $data['decision'] === 'approve'
                    ? $data['approved_points']
                    : null,
                'second_tier_reviewer_id' => $user->id,
                'second_tier_comment' => $data['comment'] ?? null,
                'second_tier_reviewed_at' => $reviewedAt,
            ]);

            // Append the review history record.
            DB::table('application_reviews')->insert([
                'application_id' => $application->id,
                'reviewer_id' => $user->id,
                'reviewer_role' => 'advisor',
                'decision' => $data['decision'],
                'comment' => $data['comment'] ?? null,
                'reviewed_at' => $reviewedAt,
                'created_at' => $reviewedAt,
                'updated_at' => $reviewedAt,
            ]);

            // Recalculate the student's score after approval.
            if ($data['decision'] === 'approve') {
                ScoreCalculator::recalculate(
                    $application->student_id,
                    $application->academic_term
                );
            }
        });

        return back()->with('success', 'Second-tier review recorded.');
    }

    public function resubmit(Request $request, BonusApplication $application)
    {
        $user = $request->user();
        abort_unless(in_array($user->role, ['student', 'class_rep']), 403);
        abort_unless($application->student_id === $user->id, 403);
        abort_unless($application->status === 'returned', 422, 'Only returned applications can be resubmitted.');

        $data = $request->validate([
            'category_id' => 'required|exists:eval_categories,id',
            'rule_id' => 'nullable|exists:scoring_rules,id',
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'requested_points' => 'required|numeric|min:0.5|max:50',
            'attachment' => 'nullable|file|max:5120',
        ]);

        $application->update([
            'category_id' => $data['category_id'],
            'rule_id' => $data['rule_id'] ?? null,
            'title' => $data['title'],
            'description' => $data['description'] ?? null,
            'requested_points' => $data['requested_points'],
            'approved_points' => null,
            'status' => 'pending_first_tier',
            'first_tier_reviewer_id' => null,
            'first_tier_comment' => null,
            'first_tier_reviewed_at' => null,
            'second_tier_reviewer_id' => null,
            'second_tier_comment' => null,
            'second_tier_reviewed_at' => null,
        ]);

        if ($request->hasFile('attachment')) {
            $file = $request->file('attachment');
            $path = $file->store('proofs', 'public');
            ApplicationAttachment::create([
                'application_id' => $application->id,
                'file_path' => $path,
                'original_name' => $file->getClientOriginalName(),
                'mime_type' => $file->getClientMimeType(),
                'file_size' => $file->getSize(),
            ]);
        }

        return back()->with('success', 'Application updated and resubmitted for first-tier review.');
    }
}
