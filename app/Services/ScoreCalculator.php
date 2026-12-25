<?php

namespace App\Services;

use Illuminate\Support\Facades\DB;

class ScoreCalculator
{
    public static function recalculate(int $studentId, string $term): void
    {
        $baseScore = (float) (DB::table('base_scores')
            ->where('student_id', $studentId)
            ->where('academic_term', $term)
            ->value('score') ?? 0);

        // Get approved bonus points grouped by category.
        $bonusByCategory = DB::table('bonus_applications')
            ->join(
                'eval_categories',
                'eval_categories.id',
                '=',
                'bonus_applications.category_id'
            )
            ->where('bonus_applications.student_id', $studentId)
            ->where('bonus_applications.academic_term', $term)
            ->where('bonus_applications.status', 'approved')
            ->where('eval_categories.type', 'bonus')
            ->select(
                'eval_categories.id',
                'eval_categories.name',
                'eval_categories.max_points',
                DB::raw('SUM(bonus_applications.approved_points) as raw_points')
            )
            ->groupBy(
                'eval_categories.id',
                'eval_categories.name',
                'eval_categories.max_points'
            )
            ->get();

        // Apply each category's individual point cap.
        $totalBonus = $bonusByCategory->sum(function ($category) {
            $rawPoints = (float) $category->raw_points;

            return $category->max_points !== null
                ? min($rawPoints, (float) $category->max_points)
                : $rawPoints;
        });

        $totalDeduction = (float) DB::table('disciplinary_deductions')
            ->where('student_id', $studentId)
            ->where('academic_term', $term)
            ->sum('deduction_points');

        $finalScore = min(100, $baseScore + $totalBonus - $totalDeduction);

        DB::table('eval_summaries')->updateOrInsert(
            [
                'student_id' => $studentId,
                'academic_term' => $term,
            ],
            [
                'base_score' => $baseScore,
                'total_bonus' => $totalBonus,
                'total_deduction' => $totalDeduction,
                'final_score' => $finalScore,
                'calculated_at' => now(),
                'updated_at' => now(),
            ]
        );

        self::recalculateClassRank($studentId, $term);
    }

    protected static function recalculateClassRank(int $studentId, string $term): void
    {
        $classId = DB::table('users')->where('id', $studentId)->value('class_id');
        if (! $classId) {
            return;
        }

        $summaries = DB::table('eval_summaries')
            ->join('users', 'users.id', '=', 'eval_summaries.student_id')
            ->where('users.class_id', $classId)
            ->where('eval_summaries.academic_term', $term)
            ->orderByDesc('eval_summaries.final_score')
            ->select('eval_summaries.id')
            ->get();

        foreach ($summaries as $index => $row) {
            DB::table('eval_summaries')
                ->where('id', $row->id)
                ->update(['class_rank' => $index + 1]);
        }
    }

    public static function recalculateAll(
        string $term,
        ?array $classIds = null
    ): void {
        $query = DB::table('users')
            ->whereIn('role', ['student', 'class_rep']);

        if ($classIds !== null) {
            $query->whereIn('class_id', $classIds);
        }

        $studentIds = $query->pluck('id');

        foreach ($studentIds as $studentId) {
            self::recalculate((int) $studentId, $term);
        }
    }

    public static function availableTerms(): array
    {
        $terms = [
            '2025-2026-1',
            '2025-2026-2',
            '2026-2027-1',
        ];

        $existingTerms = collect([
            DB::table('bonus_applications')->distinct()->pluck('academic_term'),
            DB::table('base_scores')->distinct()->pluck('academic_term'),
            DB::table('disciplinary_deductions')->distinct()->pluck('academic_term'),
            DB::table('eval_summaries')->distinct()->pluck('academic_term'),
        ])->flatten();

        return collect($terms)
            ->merge($existingTerms)
            ->filter()
            ->unique()
            ->sortDesc()
            ->values()
            ->all();
    }

    public static function activeTerm(): string
    {
        return config('app.academic_term');
    }
}
