<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $now = now();
        $term = '2026-2027-1';

        $majorId = DB::table('majors')->insertGetId([
            'code' => 'CS',
            'name' => 'Computer Science',
            'created_at' => $now,
            'updated_at' => $now,
        ]);

        $classId = DB::table('classes')->insertGetId([
            'major_id' => $majorId,
            'name' => 'CS-2024-A',
            'grade_year' => 2024,
            'created_at' => $now,
            'updated_at' => $now,
        ]);

        $adminId = DB::table('users')->insertGetId([
            'class_id' => null,
            'account_no' => 'ADMIN001',
            'name' => 'System Admin',
            'email' => 'admin@evalusys.test',
            'password' => Hash::make('password'),
            'role' => 'admin',
            'is_active' => true,
            'created_at' => $now,
            'updated_at' => $now,
        ]);

        $advisorId = DB::table('users')->insertGetId([
            'class_id' => null,
            'account_no' => 'ADV001',
            'name' => 'Dr. Lin Advisor',
            'email' => 'advisor@evalusys.test',
            'password' => Hash::make('password'),
            'role' => 'advisor',
            'is_active' => true,
            'created_at' => $now,
            'updated_at' => $now,
        ]);

        $repId = DB::table('users')->insertGetId([
            'class_id' => $classId,
            'account_no' => '2442710012L',
            'name' => 'Future Rep',
            'email' => 'rep@evalusys.test',
            'password' => Hash::make('password'),
            'role' => 'class_rep',
            'is_active' => true,
            'created_at' => $now,
            'updated_at' => $now,
        ]);

        $studentId = DB::table('users')->insertGetId([
            'class_id' => $classId,
            'account_no' => '2462710034L',
            'name' => 'Lin Ying Student',
            'email' => 'lin123@evalusys.test',
            'password' => Hash::make('password'),
            'role' => 'student',
            'is_active' => true,
            'created_at' => $now,
            'updated_at' => $now,
        ]);

        DB::table('advisor_classes')->insert([
            'advisor_id' => $advisorId,
            'class_id' => $classId,
            'created_at' => $now,
            'updated_at' => $now,
        ]);

        $bonusCatId = DB::table('eval_categories')->insertGetId([
            'name' => 'Competition Awards',
            'type' => 'bonus',
            'weight' => 100,
            'max_points' => 20,
            'is_active' => true,
            'created_at' => $now,
            'updated_at' => $now,
        ]);

        $deductionCatId = DB::table('eval_categories')->insertGetId([
            'name' => 'Disciplinary Deductions',
            'type' => 'deduction',
            'weight' => 100,
            'max_points' => null,
            'is_active' => true,
            'created_at' => $now,
            'updated_at' => $now,
        ]);

        $ruleId = DB::table('scoring_rules')->insertGetId([
            'category_id' => $bonusCatId,
            'title' => 'National Programming Contest Prize',
            'default_points' => 5,
            'max_points' => 10,
            'description' => 'Awarded for regional or national coding competition placement.',
            'is_active' => true,
            'created_at' => $now,
            'updated_at' => $now,
        ]);

        DB::table('base_scores')->insert([
            [
                'student_id' => $repId,
                'academic_term' => $term,
                'score' => 86.00,
                'recorded_by' => $advisorId,
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'student_id' => $studentId,
                'academic_term' => $term,
                'score' => 82.50,
                'recorded_by' => $advisorId,
                'created_at' => $now,
                'updated_at' => $now,
            ],
        ]);

        DB::table('bonus_applications')->insert([
            'student_id' => $studentId,
            'category_id' => $bonusCatId,
            'rule_id' => $ruleId,
            'academic_term' => $term,
            'title' => '2nd Place - Provincial Hackathon',
            'description' => 'Team lead for campus web prototype.',
            'requested_points' => 5.00,
            'status' => 'pending_first_tier',
            'created_at' => $now,
            'updated_at' => $now,
        ]);
    }
}
