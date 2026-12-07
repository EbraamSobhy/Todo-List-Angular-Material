import { Component, computed, effect, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatListModule } from '@angular/material/list';
import { MatToolbarModule } from '@angular/material/toolbar';

interface Todo {
  id: number;
  title: string;
  done: boolean;
}

type Filter = 'all' | 'active' | 'done';

const STORAGE_KEY = 'todos';

@Component({
  selector: 'app-todo',
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatButtonToggleModule,
    MatCardModule,
    MatCheckboxModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatListModule,
    MatToolbarModule,
  ],
  standalone: true,
  templateUrl: './todo.html',
  styleUrl: './todo.css',
})
export class todo {
  newTodo = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.pattern(/\S/)],
  });

  todos = signal<Todo[]>(this.load());
  filter = signal<Filter>('all');

  visible = computed(() => {
    const f = this.filter();
    return this.todos().filter((t) => (f === 'all' ? true : f === 'done' ? t.done : !t.done));
  });

  remaining = computed(() => this.todos().filter((t) => !t.done).length);

  constructor() {
    effect(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.todos()));
      } catch {}
    });
  }

  add() {
    const title = this.newTodo.value.trim();
    if (!title) return;
    this.todos.update((list) => [...list, { id: Date.now(), title, done: false }]);
    this.newTodo.reset();
  }

  toggle(id: number) {
    this.todos.update((list) => list.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  }

  remove(id: number) {
    this.todos.update((list) => list.filter((t) => t.id !== id));
  }

  clearDone() {
    this.todos.update((list) => list.filter((t) => !t.done));
  }

  private load(): Todo[] {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
    } catch {
      return [];
    }
  }
}
