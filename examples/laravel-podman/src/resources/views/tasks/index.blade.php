<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Laravel Task Manager (Podman Lab)</title>
</head>
<body style="font-family: system-ui, sans-serif; max-width: 820px; margin: 24px auto; padding: 0 16px;">
  <h1>Task Manager — Podman Laravel Lab</h1>

  @if (session('status'))
    <div style="padding: 10px 14px; background: #ecfdf5; border: 1px solid #a7f3d0; margin-bottom: 16px;">
      {{ session('status') }}
    </div>
  @endif

  @if ($errors->any())
    <ul style="padding: 10px 24px; background: #fef2f2; border: 1px solid #fecaca;">
      @foreach ($errors->all() as $error)
        <li>{{ $error }}</li>
      @endforeach
    </ul>
  @endif

  <form method="POST" action="{{ route('tasks.store') }}" enctype="multipart/form-data" style="margin-bottom: 24px; display: grid; gap: 8px;">
    @csrf
    <input type="text" name="title" value="{{ old('title') }}" placeholder="Judul tugas..." required>
    <select name="category_id">
      <option value="">-- Pilih Kategori --</option>
      @foreach ($categories as $category)
        <option value="{{ $category->id }}" @selected(old('category_id') == $category->id)>
          {{ $category->name }}
        </option>
      @endforeach
    </select>
    <select name="priority">
      <option value="low">Low</option>
      <option value="medium" selected>Medium</option>
      <option value="high">High</option>
    </select>
    <select name="status">
      <option value="todo">Todo</option>
      <option value="in_progress">In Progress</option>
      <option value="done">Done</option>
    </select>
    <input type="file" name="attachment">
    <button type="submit">Simpan Tugas</button>
  </form>

  <ul>
    @forelse ($tasks as $task)
      <li style="margin-bottom: 10px;">
        <strong>{{ $task->title }}</strong> ({{ $task->priority }} / {{ $task->status }})
        @if ($task->category)
          — [{{ $task->category->name }}]
        @endif
        <form method="POST" action="{{ route('tasks.destroy', $task) }}" style="display:inline;">
          @csrf
          @method('DELETE')
          <button type="submit">Arsipkan</button>
        </form>
      </li>
    @empty
      <li>Belum ada tugas.</li>
    @endforelse
  </ul>

  {{ $tasks->links() }}
</body>
</html>
