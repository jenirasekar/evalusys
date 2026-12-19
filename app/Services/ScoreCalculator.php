<?php

namespace App\Services;

use Illuminate\Support\Facades\DB;

class ScoreCalculator
{
    public static function recalculate(int $studentId, string $term): void
    {
        $baseScore = (float) DB::table('base_scores')
            ->where('student_id', $studentId)
            ->where('academic_term', $term)
            ->value('score') ?? 0;

        $totalBonus = (float) DB::table('bonus_applications')
            ->where('student_id', $studentId)
            ->where('academic_term', $term)
            ->where('status', 'approved')
            ->sum('approved_points');

        $totalDeduction = (float) DB::table('disciplinary_deductions')
            ->where('student_id', $studentId)
            ->where('academic_term', $term)
            ->sum('deduction_points');

        $finalScore = $baseScore + $totalBonus - $totalDeduction;

        DB::table('evaluation_summaries')->updateOrInsert(
            ['student_id' => $studentId, 'academic_term' => $term],
            [
                'base_score' => $baseScore,
                'total_bonus' => $totalBonus,
                'total_deduction' => $totalDeduction,
                'final_score' => $finalScore,
                'calculated_at' => now(),
                'updated_at' => now(),
                'created_at' => now(),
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

        $summaries = DB::table('evaluation_summaries')
            ->join('users', 'users.id', '=', 'evaluation_summaries.student_id')
            ->where('users.class_id', $classId)
            ->where('evaluation_summaries.academic_term', $term)
            ->orderByDesc('evaluation_summaries.final_score')
            ->select('evaluation_summaries.id')
            ->get();

        foreach ($summaries as $index => $row) {
            DB::table('evaluation_summaries')
                ->where('id', $row->id)
                ->update(['class_rank' => $index + 1]);
        }
    }
}
