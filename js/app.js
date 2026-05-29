"use strict";

/* ============================================================
   STORAGE MODULE
============================================================ */

const StorageModule = (() => {

  const KEY = "iso9001_tasks_v1";

  function load() {

    try {

      return JSON.parse(
        localStorage.getItem(KEY)
      ) || [];

    } catch {

      return [];
    }
  }

  function save(tasks) {

    localStorage.setItem(
      KEY,
      JSON.stringify(tasks)
    );
  }

  return { load, save };

})();

/* ============================================================
   VALIDATION MODULE
============================================================ */

const ValidationModule = (() => {

  function validateTaskInput(text, tasks) {

    const trimmed = text.trim();

    if(trimmed.length === 0){

      return {
        valid: false,
        message: "⚠ El campo no puede estar vacío."
      };
    }

    if(trimmed.length < 2){

      return {
        valid: false,
        message: "⚠ Mínimo 2 caracteres."
      };
    }

    const duplicate = tasks.some(
      t => t.text.toLowerCase() === trimmed.toLowerCase()
    );

    if(duplicate){

      return {
        valid: false,
        message: "⚠ La tarea ya existe."
      };
    }

    return {
      valid: true,
      message: ""
    };
  }

  return { validateTaskInput };

})();

/* ============================================================
   TASK MODULE
============================================================ */

const TaskModule = (() => {

  let tasks = StorageModule.load();

  function generateId(){

    return `task_${Date.now()}`;
  }

  function addTask(text){

    const newTask = {

      id: generateId(),

      text: text.trim(),

      completed: false
    };

    tasks.unshift(newTask);

    StorageModule.save(tasks);
  }

  function toggleTask(id){

    const task = tasks.find(
      t => t.id === id
    );

    if(task){

      task.completed = !task.completed;

      StorageModule.save(tasks);
    }
  }

  function deleteTask(id){

    tasks = tasks.filter(
      t => t.id !== id
    );

    StorageModule.save(tasks);
  }

  function clearCompleted(){

    tasks = tasks.filter(
      t => !t.completed
    );

    StorageModule.save(tasks);
  }

  function getFiltered(filter){

    switch(filter){

      case "pending":
        return tasks.filter(t => !t.completed);

      case "completed":
        return tasks.filter(t => t.completed);

      default:
        return [...tasks];
    }
  }

  function getStats(){

    return {

      total: tasks.length,

      pending: tasks.filter(
        t => !t.completed
      ).length,

      completed: tasks.filter(
        t => t.completed
      ).length
    };
  }

  return {

    addTask,

    toggleTask,

    deleteTask,

    clearCompleted,

    getFiltered,

    getStats
  };

})();

/* ============================================================
   UI MODULE
============================================================ */

const UIModule = (() => {

  const inputEl =
    document.getElementById("task-input");

  const addBtn =
    document.getElementById("add-btn");

  const listEl =
    document.getElementById("task-list");

  const errorEl =
    document.getElementById("error-msg");

  const statsEl =
    document.getElementById("stats-text");

  const clearBtn =
    document.getElementById("clear-completed");

  const filterBtns =
    document.querySelectorAll(".filter-btn");

  let currentFilter = "all";

  function showError(message){

    errorEl.textContent = message;
  }

  function updateStats(){

    const stats =
      TaskModule.getStats();

    statsEl.innerHTML =
      `${stats.total} tareas · ` +
      `${stats.pending} pendientes · ` +
      `${stats.completed} completadas`;
  }

  function createTaskElement(task){

    const li = document.createElement("li");

    li.className =
      `task-item ${task.completed ? "completed" : ""}`;

    const checkBtn =
      document.createElement("button");

    checkBtn.className =
      `task-check ${task.completed ? "checked" : ""}`;

    checkBtn.addEventListener("click", () => {

      TaskModule.toggleTask(task.id);

      renderList();
    });

    const text =
      document.createElement("span");

    text.className = "task-text";

    text.textContent = task.text;

    const deleteBtn =
      document.createElement("button");

    deleteBtn.className = "delete-btn";

    deleteBtn.textContent = "Eliminar";

    deleteBtn.addEventListener("click", () => {

      TaskModule.deleteTask(task.id);

      renderList();
    });

    li.append(
      checkBtn,
      text,
      deleteBtn
    );

    return li;
  }

  function renderList(){

    listEl.innerHTML = "";

    const tasks =
      TaskModule.getFiltered(currentFilter);

    tasks.forEach(task => {

      listEl.appendChild(
        createTaskElement(task)
      );
    });

    updateStats();
  }

  function onAdd(){

    const text = inputEl.value;

    const validation =
      ValidationModule.validateTaskInput(
        text,
        TaskModule.getFiltered("all")
      );

    showError(validation.message);

    if(!validation.valid){

      return;
    }

    TaskModule.addTask(text);

    inputEl.value = "";

    renderList();
  }

  function onFilter(filter){

    currentFilter = filter;

    filterBtns.forEach(btn => {

      btn.classList.toggle(
        "active",
        btn.dataset.filter === filter
      );
    });

    renderList();
  }

  function bindEvents(){

    addBtn.addEventListener(
      "click",
      onAdd
    );

    inputEl.addEventListener(
      "keydown",
      e => {

        if(e.key === "Enter"){

          onAdd();
        }
      }
    );

    clearBtn.addEventListener(
      "click",
      () => {

        TaskModule.clearCompleted();

        renderList();
      }
    );

    filterBtns.forEach(btn => {

      btn.addEventListener(
        "click",
        () => onFilter(btn.dataset.filter)
      );
    });
  }

  function init(){

    bindEvents();

    renderList();
  }

  return { init };

})();

/* ============================================================
   INIT APP
============================================================ */

document.addEventListener(
  "DOMContentLoaded",
  () => {

    UIModule.init();

    console.log(
      "Aplicación iniciada correctamente"
    );
  }
);