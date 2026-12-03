<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreTaskRequest;
use App\Models\Category;
use App\Models\Task;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Storage;
use Illuminate\View\View;

class TaskController extends Controller
{
    public function index(Request $request): View
    {
        $tasks = Task::query()
            ->with(['category', 'user'])
            ->when($request->string('status')->toString(), fn ($q, $status) => $q->where('status', $status))
            ->when($request->string('q')->toString(), fn ($q, $search) => $q->where('title', 'like', "%{$search}%"))
            ->latest()
            ->paginate(10)
            ->withQueryString();

        $categories = Cache::remember('categories.all', 300, fn () => Category::query()->orderBy('name')->get());

        return view('tasks.index', compact('tasks', 'categories'));
    }

    public function store(StoreTaskRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $data['user_id'] = $request->user()?->id ?? 1;

        if ($request->hasFile('attachment')) {
            $data['attachment_path'] = $request->file('attachment')->store('attachments', 'local');
        }

        Task::create($data);

        return redirect()->route('tasks.index')->with('status', 'Tugas baru berhasil ditambahkan.');
    }

    public function destroy(Task $task): RedirectResponse
    {
        if ($task->attachment_path) {
            Storage::disk('local')->delete($task->attachment_path);
        }

        $task->delete();

        return redirect()->route('tasks.index')->with('status', 'Tugas dipindahkan ke arsip.');
    }
}
