<script lang="ts">
  import { supabaseClient } from "$lib/client/supabaseClient";
  import { goto } from "$app/navigation";
  import { onMount } from "svelte";

  let session: any = null;
  let taskName = '';
  let insertFeedback: { message: string, type: 'success' | 'error' } | null = null;

  let tasks: Array<{ id: number, task_name: string, user_id: string, finished?: boolean }> = [];
  let editingTaskId: number | null = null;
  let editingTaskName: string = '';

  let selectedTaskId: number | null = null;
  let taskDetails: { description: string; command: string; workedhours: number } = { description: '', command: '', workedhours: 0 };
  let taskInfoList: Array<{ id: number; taskid: number; description: string | null; command: string | null; workedhours: number; created_at?: string }> = [];

  let rightEditId: number | null = null;
  let rightEditData: { description: string; command: string; workedhours: number } = { description: '', command: '', workedhours: 0 };
 
 
 
  $: totalTasks = tasks.length;
  $: completedTasks = tasks.filter(t => t.finished).length;
  $: incompletedTasks = totalTasks - completedTasks;
  $: totalWorkedHours = selectedTaskId? taskInfoList.filter(info => info.taskid === selectedTaskId).reduce((acc, info) => acc + (info.workedhours || 0), 0): 0;

  async function fetchTasks() {
    if (!session?.user?.id) return;
    const { data, error } = await supabaseClient
      .from('tasks')
      .select('id, task_name, finished')
      .eq('user_id', session.user.id)
      .order('id', { ascending: false });
    if (!error && data) tasks = data;
     console.log(tasks);
  }

  function editTask(task: { id: number, task_name: string }) {
    editingTaskId = task.id;
    editingTaskName = task.task_name;
    insertFeedback = null;
  }

  function cancelEdit() {
    editingTaskId = null;
    editingTaskName = '';
    insertFeedback = null;
  }

  async function saveTask() {
    if (!editingTaskName.trim() || !editingTaskId) {
      insertFeedback = { message: "Task name cannot be empty.", type: 'error' };
      return;
    }
    const { error } = await supabaseClient
      .from('tasks')
      .update({ task_name: editingTaskName.trim() })
      .eq('id', editingTaskId)
      .eq('user_id', session.user.id);
    if (!error) {
      insertFeedback = { message: "Task updated successfully!", type: 'success' };
      cancelEdit();
      await fetchTasks();
      setTimeout(() => insertFeedback = null, 3000);
    } else insertFeedback = { message: `Error: ${error.message}`, type: 'error' };
  }

  async function deleteTask(taskId: number) {
    const { error } = await supabaseClient
      .from('tasks')
      .delete()
      .eq('id', taskId)
      .eq('user_id', session.user.id);
    if (!error) {
      insertFeedback = { message: "Task deleted successfully!", type: 'success' };
      await fetchTasks();
      setTimeout(() => insertFeedback = null, 3000);
    } else insertFeedback = { message: `Error: ${error.message}`, type: 'error' };
  }

  async function addTask() {
    const taskText = taskName.trim();
    if (!taskText) {
      insertFeedback = { message: "Task name cannot be empty.", type: 'error' };
      return;
    }
    const { error } = await supabaseClient
      .from('tasks')
      .insert({ task_name: taskText, user_id: session.user.id });
    if (!error) {
      taskName = '';
      insertFeedback = { message: "Task added successfully!", type: 'success' };
      await fetchTasks();
      setTimeout(() => insertFeedback = null, 3000);
    } else insertFeedback = { message: `Error: ${error.message}`, type: 'error' };
  }

  async function selectTask(task: { id: number }) {
    selectedTaskId = task.id;
    taskDetails = { description: '', command: '', workedhours: 0 };
    const { data, error } = await supabaseClient
      .from('task_info')
      .select('*')
      .eq('taskid', task.id)
      .order('id', { ascending: false });

    if (!error && data) {
      taskInfoList = data;
    } else {
      taskInfoList = [];
    }
  }

  async function saveTaskInfo() {
    if (!selectedTaskId) return;
    const now = new Date();
    const istOffset = 5.5 * 60 * 60 * 1000; 
    const istTime = new Date(now.getTime() + istOffset);
    const { error } = await supabaseClient
      .from('task_info')
      .insert({
        taskid: selectedTaskId,
        userid: session.user.id,
        description: taskDetails.description,
        command: taskDetails.command,
        workedhours: taskDetails.workedhours,
        created_at: istTime.toISOString()
      });

    if (!error) {
      insertFeedback = { message: "Task info saved successfully!", type: 'success' };
      taskDetails = { description: '', command: '', workedhours: 0 };
      await fetchTaskInfoList();
      setTimeout(() => insertFeedback = null, 3000);
    } else insertFeedback = { message: `Error: ${error.message}`, type: 'error' };
  }

  async function fetchTaskInfoList() {
    const { data, error } = await supabaseClient
      .from('task_info')
      .select('*')
      .eq('userid', session.user.id)
      .order('id', { ascending: false });
    if (!error && data) taskInfoList = data;
    console.log(taskInfoList)
  }

  async function editRighttask(info:{ id: number; description: string | null; command: string | null; workedhours: number }) {
    rightEditId=info.id;
    rightEditData={
      description:info.description ?? '',
      command:info.command?? '',
      workedhours:info.workedhours??0
    };
  }

  async function saveRightEdit() {
    if(rightEditId===null) return;
    const {error}=await supabaseClient
      .from('task_info')
      .update({
        description: rightEditData.description,
        command: rightEditData.command,
        workedhours: rightEditData.workedhours
      })
      .eq('id',rightEditId)
      .eq('userid',session.user.id);

    if (!error) {
      insertFeedback = { message: 'Task info updated!', type: 'success' };
      rightEditId = null;
      await fetchTaskInfoList();
      setTimeout(() => insertFeedback = null, 3000);
    } else {
      insertFeedback = { message: `Error: ${error.message}`, type: 'error' };
    }
  }

  async function finishTask(task: { id: number }) {
    const { error } = await supabaseClient
      .from('tasks')
      .update({ finished: true })
      .eq('id', task.id);

    if (!error) {
      tasks = tasks.map(t => t.id === task.id ? { ...t, finished: true } : t);
      insertFeedback = { message: "Task marked as finished!", type: 'success' };
      setTimeout(() => insertFeedback = null, 3000);
    } else {
      insertFeedback = { message: `Error: ${error.message}`, type: 'error' };
    }
  }

  async function DeleteRighttask(info: { id: number }) {
    if (!session?.user?.id) {
      insertFeedback = { message: "Not authenticated", type: 'error' };
      return;
    }

    const { error } = await supabaseClient
      .from('task_info')
      .delete()
      .eq('id', info.id)
      .eq('userid', session.user.id);

    if (!error) {
      insertFeedback = { message: "Task deleted successfully!", type: 'success' };
      await fetchTaskInfoList();
      setTimeout(() => (insertFeedback = null), 3000);
    } else {
      insertFeedback = { message: `Error: ${error.message}`, type: 'error' };
    }
  }

  onMount(async () => {
    const { data } = await supabaseClient.auth.getSession();
    session = data.session;
     console.log(session)
    if (!session) goto("/login");
    else {
      await fetchTasks();
      await fetchTaskInfoList();
    }
  });

  async function logout() {
    await supabaseClient.auth.signOut();
    session = null;
    goto("/login");
  }
</script>

<div class="app-layout">
  <header class="app-header">
    <h1 class="nav-title">TODO APP</h1>
    {#if session}
      <div class="user-section">
  <span>{session.user.user_metadata.full_name}</span>
        <button onclick={logout}>Logout</button>
      </div>
    {/if}
  </header>
  

  <div class="content-wrapper">
    <!-- Left Sidebar -->
    <aside class="sidebar">
      <div class="add-task">
        <input type="text" bind:value={taskName} placeholder="New task"/>
        <button onclick={addTask}>Add</button>
        {#if insertFeedback && !editingTaskId}
          <p class={insertFeedback.type}>{insertFeedback.message}</p>
        {/if}
      </div>

      <ul class="task-list">
        {#each tasks as task}
          <li class="task-item {task.finished ? 'finished' : ''} {selectedTaskId === task.id ? 'selected' : ''}" onclick={() => selectTask(task)}>
            <span>{task.task_name}</span>
            <div class="task-actions">
              {#if !task.finished}
                <button onclick={(e)=>{ e.stopPropagation(); editTask(task); }}>✏️</button>
                <button onclick={(e)=>{ e.stopPropagation(); finishTask(task); }}>✅</button>
                {/if}
                <button onclick={(e)=>{ e.stopPropagation(); deleteTask(task.id); }}>🗑️</button>
            </div>
          </li>
        {/each}
      </ul>
    </aside>

    <!-- Center Content -->
    <main class="main-content">
      
        <div class="stats-grid">
          <div class="stat-box total">
            <h3>Total Tasks</h3>
            <p>{totalTasks}</p>
          </div>
          <div class="stat-box completed">
            <h3>Completed Tasks</h3>
            <p>{completedTasks}</p>
          </div>
          <div class="stat-box incompleted">
            <h3>Incomplete Tasks</h3>
            <p>{incompletedTasks}</p>
          </div>
        </div>
{#if selectedTaskId}
        <div class="selected-task-card">
          <h3>Task:{tasks.find(t => t.id === selectedTaskId)?.task_name ?? '-'}</h3>

          {#if !tasks.find(t => t.id === selectedTaskId)?.finished}
            <label>Description:</label>
            <textarea bind:value={taskDetails.description}></textarea>

            <label>Command:</label>
            <input type="text" bind:value={taskDetails.command}/>

            <label>Worked Hours:</label>
            <input type="number" bind:value={taskDetails.workedhours} min="0"/>

            <button onclick={saveTaskInfo}>Save Info</button>
          {:else}
            <p style="color:#16a34a; font-weight:600;">This task is finished. You cannot edit it.</p>
          {/if}
        </div>
      {:else}
        <p>Select a task to add/edit details</p>
      {/if}
    </main>

    <!-- Right Sidebar -->
<aside class="sidebar right">
  {#if selectedTaskId}
    <h3>Task Info</h3>
    <div class="task-info-list">
      <p><strong>Total Worked Hours:</strong> {totalWorkedHours}</p>
      {#each taskInfoList.filter(info => info.taskid === selectedTaskId) as info}
        <div class="task-card">
          <h4>{tasks.find(t => t.id === info.taskid)?.task_name}</h4>
          <p><strong>Description:</strong> {info.description || '-'}</p>
          <p><strong>Command:</strong> {info.command || '-'}</p>
          <p><strong>Worked Hours:</strong> {info.workedhours}</p>
          <p><strong>Saved At:</strong> {new Date(info.created_at).toLocaleString("en-GB", { timeZone: "Asia/Kolkata" })}</p>
          
          <div class="task-card-buttons">
            {#if !tasks.find(t => t.id === info.taskid)?.finished}
              <button onclick={()=>editRighttask(info)}>✏️</button>
            {/if}
            <button onclick={()=>DeleteRighttask(info)}>🗑️</button>
          </div>
        </div>
      {/each}
    </div>
  {:else}
    <p>Select a task to see info</p>
  {/if}
</aside>

  </div>

  {#if editingTaskId}
    <div class="modal-backdrop" onclick={cancelEdit}>
      <div class="modal" onclick={(e)=>e.stopPropagation()}>
        <h2>Edit Task</h2>
        <input type="text" bind:value={editingTaskName} onkeydown={(e)=>e.key==='Enter' && saveTask()}/>
        <div class="modal-actions">
          <button onclick={cancelEdit}>Cancel</button>
          <button onclick={saveTask}>Save</button>
        </div>
      </div>
    </div>
  {/if}

  {#if rightEditId !== null}
    <div class="modal-backdrop right-edit" onclick={() => rightEditId = null}>
      <div class="modal right-edit" onclick={(e) => e.stopPropagation()}>
        <h2>Edit Task Info</h2>
        <label>Description:</label>
        <textarea bind:value={rightEditData.description}></textarea>

        <label>Command:</label>
        <input type="text" bind:value={rightEditData.command} />

        <label>Worked Hours:</label>
        <input type="number" bind:value={rightEditData.workedhours} min="0" />

        <div class="modal-actions right-edit">
          <button onclick={() => rightEditId = null}>Cancel</button>
          <button onclick={saveRightEdit}>Save</button>
        </div>
      </div>
    </div>
  {/if}
</div>

<style>/* ================== Base ================== */
body {
  margin: 0;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  background: #f3f4f6;
  color: #111827;
}

.app-layout {
  display: flex;
  flex-direction: column;
  height: 100vh;
}

/* ================== Header ================== */
.app-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: linear-gradient(90deg, #4f46e5, #6366f1);
  color: white;
  padding: 15px 30px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  border-bottom-left-radius: 12px;
  border-bottom-right-radius: 12px;
}

.nav-title {
  font-size: 1.75rem;
  font-weight: 700;
  letter-spacing: 1px;
}

.user-section {
  display: flex;
  align-items: center;
  gap: 15px;
}

.user-section button {
  padding: 6px 14px;
  background: #f3f4f6;
  color: #4f46e5;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 500;
  transition: 0.3s;
}

.user-section button:hover {
  background: #e0e7ff;
  transform: translateY(-2px);
}

/* ================== Layout ================== */
.content-wrapper {
  display: flex;
  flex: 1;
  overflow: hidden;
}

/* ================== Left Sidebar ================== */
.sidebar {
  width: 280px;
  background: #fff;
  padding: 20px;
  border-right: 1px solid #e5e7eb;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 20px;
  border-radius: 0 12px 12px 0;
  box-shadow: 2px 0 12px rgba(0, 0, 0, 0.03);
}

.add-task {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.add-task input {
  padding: 12px;
  border-radius: 10px;
  border: 1px solid #d1d5db;
  font-size: 0.95rem;
  transition: 0.3s;
}

.add-task input:focus {
  outline: none;
  border-color: #4f46e5;
  box-shadow: 0 0 8px rgba(79, 70, 229, 0.2);
}

.add-task button {
  padding: 12px;
  background: #4f46e5;
  color: #fff;
  border: none;
  border-radius: 10px;
  font-weight: 600;
  cursor: pointer;
  transition: 0.3s;
}

.add-task button:hover {
  background: #3730a3;
  transform: translateY(-2px);
}

/* ================== Task List ================== */
.task-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 0;
  margin: 0;
  list-style: none;
}

.task-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 18px;
  border-radius: 12px;
  background: #f9fafb;
  cursor: pointer;
  border: 1px solid #e5e7eb;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.03);
  transition: 0.3s;
}

.task-item:hover {
  background: #eef2ff;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.task-item.selected {
  background: #000000;
  color: white;
  font-weight: 600;
  box-shadow: 0 6px 16px rgba(79, 70, 229, 0.3);
}

.task-item.finished {
  background: #d1fae5; /* light green */
  color: #166534;
  font-weight: 600;
  cursor: default;
}

.task-actions {
  display: flex;
  gap: 8px;
}

.task-actions button {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 1rem;
  transition: 0.2s;
}

.task-actions button:hover {
  color: #4f46e5;
  transform: scale(1.1);
}

/* ================== Main Content ================== */
.main-content {
  flex: 1;
  padding: 25px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 25px;
}

/* ================== Stats ================== */
.stats-grid {
  display: flex;
  gap: 20px;
  justify-content: center;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.stat-box {
  flex: 1;
  min-width: 150px;
  background: white;
  padding: 20px;
  border-radius: 12px;
  text-align: center;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  transition: 0.3s;
}

.stat-box:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.12);
}

.stat-box h3 {
  font-size: 1rem;
  margin-bottom: 6px;
  color: #374151;
  font-weight: 600;
}

.stat-box p {
  font-size: 1.5rem;
  font-weight: 700;
  margin: 0;
  color: #111827;
}

/* Colorful Stat Boxes */
.stat-box.total {
  background: linear-gradient(135deg, #a5b4fc, #6366f1); /* purple gradient */
  color: white;
}

.stat-box.completed {
  background: linear-gradient(135deg, #6ee7b7, #10b981); /* green gradient */
  color: white;
}

.stat-box.incompleted {
  background: linear-gradient(135deg, #fecaca, #f43f5e); /* red gradient */
  color: white;
}

/* ================== Selected Task Card ================== */
.selected-task-card {
  background: white;
  padding: 25px;
  border-radius: 12px;
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.08);
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.selected-task-card h3 { color: #4f46e5; font-size: 1.35rem; margin-bottom: 10px; }
.selected-task-card label { font-weight: 500; margin: 8px 0 4px; }
.selected-task-card input, .selected-task-card textarea {
  width: 100%;
  padding: 12px;
  border-radius: 10px;
  border: 1px solid #d1d5db;
  font-size: 1rem;
  margin-bottom: 12px;
}
.selected-task-card input:focus, .selected-task-card textarea:focus {
  outline: none;
  border-color: #4f46e5;
  box-shadow: 0 0 8px rgba(79,70,229,0.2);
}
.selected-task-card button {
  padding: 12px 20px;
  background: #4f46e5;
  color: white;
  border: none;
  border-radius: 10px;
  cursor: pointer;
  font-weight: 600;
  transition: 0.3s;
}
.selected-task-card button:hover { background: #3730a3; transform: translateY(-2px); }

/* ================== Right Sidebar ================== */
/* ================== Right Sidebar ================== *//* ================== Right Sidebar ================== */
.sidebar.right {
  width: 400px;
  border-left: 1px solid #e5e7eb;
  border-radius: 12px 0 0 12px;
  padding: 20px;
  background: #fff;
  box-shadow: -2px 0 12px rgba(0, 0, 0, 0.03);
  display: flex;
  flex-direction: column;
  gap: 20px;
  overflow-y: auto;
}

/* Task Info List */
.task-info-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
}

/* Task Card */
.task-card {
  background: #fafafa; /* soft light green */
  padding: 16px 20px;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  transition: 0.3s;
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.task-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.12);
}

.task-card h4 {
  margin-bottom: 8px;
  font-size: 1rem;
  color: #166534;
  text-align: left;
  font-weight: 600;
}

/* Align label/value in each row */
.task-card p {
  margin: 4px 0;
  font-size: 0.95rem;
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.task-card p strong {
  flex-shrink: 0;
  width: 120px; /* fixed width for labels */
  color: #000000;
}

.task-card p span {
  flex: 1;
  text-align: left;
}

/* Edit/Delete Buttons in same line */
.task-card-buttons {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
}

.task-card-buttons button {
  padding: 6px 12px;
  background: #4f46e5;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 500;
  transition: 0.3s;
}

.task-card-buttons button:hover {
  background: #3730a3;
  transform: translateY(-2px);
}


/* ================== Buttons on same line ================== */
.task-card-buttons {
  display: flex;
  justify-content: flex-end; /* align to right */
  gap: 10px;
  margin-top: 6px;
}

.task-card-buttons button {
  background: #4f46e5; /* purple */
  color: white;         /* white icons/text */
  border: none;
  border-radius: 8px;
  padding: 6px 10px;
  cursor: pointer;
  font-size: 1rem;
  transition: 0.2s;
}

.task-card-buttons button:hover {
  background: #3730a3;
  transform: scale(1.1);
}


/* ================== Modal ================== */
.modal-backdrop {
  position: fixed;
  top: 0; left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0,0,0,0.35);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 100;
}

.modal {
  background: white;
  padding: 30px;
  border-radius: 16px;
  width: 400px;
  max-width: 90%;
  box-shadow: 0 12px 30px rgba(0,0,0,0.2);
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.modal h2 { color: #4f46e5; text-align: center; font-size: 1.35rem; margin-bottom: 10px; }

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.modal-actions button:first-child {
  background: #f3f4f6; color: #374151;
}
.modal-actions button:last-child {
  background: #4f46e5; color: white;
}
.modal-actions button:last-child:hover {
  background: #3730a3; transform: translateY(-2px);
}
</style>