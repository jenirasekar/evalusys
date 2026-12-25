<?php

namespace App\Http\Controllers;

use App\Services\ScoreCalculator;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;

class AdminController extends Controller
{
    private function ensureAdmin(Request $request): void
    {
        abort_unless($request->user()->role === 'admin', 403);
    }

    public function index(Request $request)
    {
        $this->ensureAdmin($request);

        return Inertia::render('Admin/Index', [
            'majors' => DB::table('majors')->orderBy('code')->get(),
            'classes' => DB::table('classes')
                ->join('majors', 'majors.id', '=', 'classes.major_id')
                ->select('classes.*', 'majors.name as major_name', 'majors.code as major_code')
                ->orderBy('classes.name')
                ->get(),
            'users' => DB::table('users')
                ->leftJoin('classes', 'classes.id', '=', 'users.class_id')
                ->select('users.id', 'users.account_no', 'users.name', 'users.email', 'users.role', 'users.class_id', 'users.is_active', 'classes.name as class_name')
                ->orderBy('users.role')
                ->orderBy('users.name')
                ->get(),
            'advisorAssignments' => DB::table('advisor_classes')
                ->join('users', 'users.id', '=', 'advisor_classes.advisor_id')
                ->join('classes', 'classes.id', '=', 'advisor_classes.class_id')
                ->select('advisor_classes.id', 'users.name as advisor_name', 'classes.name as class_name')
                ->orderBy('users.name')
                ->get(),
            'categories' => DB::table('eval_categories')->orderBy('type')->orderBy('name')->get(),
            'rules' => DB::table('scoring_rules')
                ->join('eval_categories', 'eval_categories.id', '=', 'scoring_rules.category_id')
                ->select('scoring_rules.*', 'eval_categories.name as category_name')
                ->orderBy('eval_categories.name')
                ->orderBy('scoring_rules.title')
                ->get(),
        ]);
    }

    // --- Majors ---
    public function storeMajor(Request $request)
    {
        $this->ensureAdmin($request);
        $data = $request->validate([
            'code' => 'required|string|max:30|unique:majors,code',
            'name' => 'required|string|max:255',
        ]);

        DB::table('majors')->insert([
            'code' => strtoupper($data['code']),
            'name' => $data['name'],
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return back()->with('success', 'Major added.');
    }


    public function updateMajor(Request $request, int $id)
    {
        $this->ensureAdmin($request);
        $data = $request->validate([
            'code' => "required|string|max:30|unique:majors,code,{$id}",
            'name' => 'required|string|max:255',
        ]);

        DB::table('majors')->where('id', $id)->update([
            'code' => strtoupper($data['code']),
            'name' => $data['name'],
            'updated_at' => now(),
        ]);

        return back()->with('success', 'Major updated.');
    }

    public function deleteMajor(Request $request, int $id)
    {
        $this->ensureAdmin($request);
        if (DB::table('classes')->where('major_id', $id)->exists()) {
            return back()->with('error', 'Cannot delete a major that still has classes.');
        }

        DB::table('majors')->where('id', $id)->delete();
        return back()->with('success', 'Major deleted.');
    }

    // --- Classes ---
    public function storeClass(Request $request)
    {
        $this->ensureAdmin($request);
        $data = $request->validate([
            'major_id' => 'required|exists:majors,id',
            'name' => 'required|string|max:255',
            'grade_year' => 'required|integer|min:2000|max:2100',
        ]);

        DB::table('classes')->insert([
            'major_id' => $data['major_id'],
            'name' => $data['name'],
            'grade_year' => $data['grade_year'],
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return back()->with('success', 'Class added.');
    }

    public function updateClass(Request $request, int $id)
    {
        $this->ensureAdmin($request);
        $data = $request->validate([
            'major_id' => 'required|exists:majors,id',
            'name' => 'required|string|max:255',
            'grade_year' => 'required|integer|min:2000|max:2100',
        ]);

        DB::table('classes')->where('id', $id)->update([
            'major_id' => $data['major_id'],
            'name' => $data['name'],
            'grade_year' => $data['grade_year'],
            'updated_at' => now(),
        ]);

        return back()->with('success', 'Class updated.');
    }

    public function deleteClass(Request $request, int $id)
    {
        $this->ensureAdmin($request);
        if (DB::table('users')->where('class_id', $id)->exists()) {
            return back()->with('error', 'Cannot delete a class that still has assigned students.');
        }

        DB::table('advisor_classes')->where('class_id', $id)->delete();
        DB::table('classes')->where('id', $id)->delete();
        return back()->with('success', 'Class deleted.');
    }

    // --- Evaluation Categories ---
    public function storeCategory(Request $request)
    {
        $this->ensureAdmin($request);
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'type' => 'required|in:base,bonus,deduction',
            'weight' => 'required|numeric|min:0|max:100',
            'max_points' => 'nullable|numeric|min:0|max:200',
        ]);

        DB::table('eval_categories')->insert([
            'name' => $data['name'],
            'type' => $data['type'],
            'weight' => $data['weight'],
            'max_points' => $data['max_points'] ?? null,
            'is_active' => true,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return back()->with('success', 'Evaluation category created.');
    }

    public function updateCategory(Request $request, int $id)
    {
        $this->ensureAdmin($request);

        $data = $request->validate([
            'name' => 'required|string|max:255',
            'type' => 'required|in:base,bonus,deduction',
            'weight' => 'required|numeric|min:0|max:100',
            'max_points' => 'nullable|numeric|min:0|max:200',
        ]);

        DB::transaction(function () use ($data, $id) {
            DB::table('eval_categories')
                ->where('id', $id)
                ->update([
                    'name' => $data['name'],
                    'type' => $data['type'],
                    'weight' => $data['weight'],
                    'max_points' => $data['max_points'] ?? null,
                    'updated_at' => now(),
                ]);

            // Recalculate all existing academic terms.
            foreach (ScoreCalculator::availableTerms() as $term) {
                ScoreCalculator::recalculateAll($term);
            }
        });

        return back()->with(
            'success',
            'Evaluation category updated and student scores recalculated.'
        );
    }

    public function deleteCategory(Request $request, int $id)
    {
        $this->ensureAdmin($request);
        $inUse = DB::table('bonus_applications')->where('category_id', $id)->exists()
            || DB::table('disciplinary_deductions')->where('category_id', $id)->exists();

        if ($inUse) {
            return back()->with('error', 'Cannot delete a category referenced by applications or deductions.');
        }

        DB::table('eval_categories')->where('id', $id)->delete();
        return back()->with('success', 'Evaluation category deleted.');
    }

    // --- Scoring Rules ---
    public function storeRule(Request $request)
    {
        $this->ensureAdmin($request);
        $data = $request->validate([
            'category_id' => 'required|exists:eval_categories,id',
            'title' => 'required|string|max:255',
            'default_points' => 'required|numeric|min:0|max:100',
            'max_points' => 'nullable|numeric|min:0|max:100',
            'description' => 'nullable|string',
        ]);

        DB::table('scoring_rules')->insert([
            'category_id' => $data['category_id'],
            'title' => $data['title'],
            'default_points' => $data['default_points'],
            'max_points' => $data['max_points'] ?? null,
            'description' => $data['description'] ?? null,
            'is_active' => true,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return back()->with('success', 'Scoring rule created.');
    }

    public function updateRule(Request $request, int $id)
    {
        $this->ensureAdmin($request);
        $data = $request->validate([
            'category_id' => 'required|exists:eval_categories,id',
            'title' => 'required|string|max:255',
            'default_points' => 'required|numeric|min:0|max:100',
            'max_points' => 'nullable|numeric|min:0|max:100',
            'description' => 'nullable|string',
        ]);

        DB::table('scoring_rules')->where('id', $id)->update([
            'category_id' => $data['category_id'],
            'title' => $data['title'],
            'default_points' => $data['default_points'],
            'max_points' => $data['max_points'] ?? null,
            'description' => $data['description'] ?? null,
            'updated_at' => now(),
        ]);

        return back()->with('success', 'Scoring rule updated.');
    }

    public function deleteRule(Request $request, int $id)
    {
        $this->ensureAdmin($request);
        DB::table('scoring_rules')->where('id', $id)->delete();
        return back()->with('success', 'Scoring rule deleted.');
    }

    public function storeUser(Request $request)
    {
        $this->ensureAdmin($request);
        $data = $request->validate(
            [
                'account_no' => 'required|string|max:50|unique:users,account_no',
                'name' => 'required|string|max:255',
                'email' => 'required|email|unique:users,email',
                'password' => 'required|string|min:6',
                'role' => 'required|in:student,class_rep,advisor,admin',
                'class_id' => 'nullable|exists:classes,id',
            ],
            [
                'account_no.unique' => 'The account number has already been taken.',
                'email.unique' => 'The email address has already been taken.'
            ]
        );

        DB::table('users')->insert([
            'account_no' => $data['account_no'],
            'name' => $data['name'],
            'email' => $data['email'],
            'password' => Hash::make($data['password']),
            'role' => $data['role'],
            'class_id' => in_array($data['role'], ['student', 'class_rep']) ? ($data['class_id'] ?? null) : null,
            'is_active' => true,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return back()->with('success', 'User account created.');
    }

    public function toggleUser(Request $request, int $id)
    {
        $this->ensureAdmin($request);
        if ($request->user()->id === $id) {
            return back()->with('success', 'You cannot deactivate your own admin account.');
        }

        $current = DB::table('users')->where('id', $id)->value('is_active');
        if ($current !== null) {
            DB::table('users')->where('id', $id)->update([
                'is_active' => ! $current,
                'updated_at' => now(),
            ]);
        }

        return back()->with('success', 'User status updated.');
    }

    public function assignAdvisor(Request $request)
    {
        $this->ensureAdmin($request);
        $data = $request->validate([
            'advisor_id' => 'required|exists:users,id',
            'class_id' => 'required|exists:classes,id',
        ]);

        $isAdvisor = DB::table('users')->where('id', $data['advisor_id'])->where('role', 'advisor')->exists();
        abort_unless($isAdvisor, 422, 'Selected user must have the advisor role.');

        DB::table('advisor_classes')->updateOrInsert(
            ['advisor_id' => $data['advisor_id'], 'class_id' => $data['class_id']],
            ['updated_at' => now(), 'created_at' => now()]
        );

        return back()->with('success', 'Advisor assigned to class.');
    }

    public function removeAdvisorAssignment(Request $request, int $id)
    {
        $this->ensureAdmin($request);
        DB::table('advisor_classes')->where('id', $id)->delete();

        return back()->with('success', 'Assignment removed.');
    }
}
