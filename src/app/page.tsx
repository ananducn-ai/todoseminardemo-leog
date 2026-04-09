"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface Todo {
  _id: string;
  title: string;
  completed: boolean;
  createdAt: string;
}

export default function Home() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [todos, setTodos] = useState<Todo[]>([]);
  const [newTodo, setNewTodo] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    } else if (status === "authenticated") {
      fetchTodos();
    }
  }, [status, router]);

  const fetchTodos = async () => {
    try {
      const res = await fetch("/api/todos");
      if (res.ok) {
        const data = await res.json();
        setTodos(data);
      }
    } catch (error) {
      console.error("Failed to fetch todos", error);
    } finally {
      setLoading(false);
    }
  };

  const addTodo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTodo.trim()) return;

    try {
      const res = await fetch("/api/todos", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ title: newTodo }),
      });

      if (res.ok) {
        setNewTodo("");
        fetchTodos();
      }
    } catch (error) {
      console.error("Failed to add todo", error);
    }
  };

  const toggleTodo = async (id: string, completed: boolean) => {
    try {
      const res = await fetch(`/api/todos/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ completed: !completed }),
      });

      if (res.ok) {
        fetchTodos();
      }
    } catch (error) {
      console.error("Failed to toggle todo", error);
    }
  };

  const deleteTodo = async (id: string) => {
    try {
      const res = await fetch(`/api/todos/${id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        fetchTodos();
      }
    } catch (error) {
      console.error("Failed to delete todo", error);
    }
  };

  if (status === "loading" || loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "60vh" }}>
        <p style={{ color: "var(--text-secondary)", fontSize: "1.2rem" }}>Loading your tasks...</p>
      </div>
    );
  }

  if (status === "unauthenticated") {
    return null; // Handled by router.push
  }

  return (
    <div className="container animate-fade-in" style={{ marginTop: "3rem" }}>
      <div style={{ marginBottom: "3rem", textAlign: "center" }}>
        <h1 style={{ fontSize: "2.5rem", marginBottom: "0.5rem" }}>Your Tasks</h1>
        <p style={{ color: "var(--text-secondary)", fontSize: "1.1rem" }}>
          What do you need to get done today?
        </p>
      </div>

      <div className="glass-panel" style={{ padding: "1.5rem 2rem", marginBottom: "2rem" }}>
        <form onSubmit={addTodo} style={{ display: "flex", gap: "1rem" }}>
          <input
            type="text"
            value={newTodo}
            onChange={(e) => setNewTodo(e.target.value)}
            placeholder="Add a new task..."
            className="input-field"
            style={{ padding: "1rem 1.5rem", fontSize: "1.1rem" }}
          />
          <button type="submit" className="btn" style={{ padding: "0 2rem", whiteSpace: "nowrap" }}>
            Add Task
          </button>
        </form>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
        {todos.length === 0 ? (
          <div className="glass-panel" style={{ textAlign: "center", padding: "4rem 2rem" }}>
            <h2 style={{ color: "var(--text-secondary)", fontWeight: "400", marginBottom: "1rem" }}>
              No tasks yet 
            </h2>
            <p style={{ color: "var(--border-color)" }}>Add one above to get started.</p>
          </div>
        ) : (
          todos.map((todo) => (
            <div
              key={todo._id}
              className="glass-panel animate-fade-in"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "1rem 1.5rem",
                transition: "all 0.2s ease",
              }}
            >
              <div 
                style={{ 
                  display: "flex", 
                  alignItems: "center", 
                  gap: "1rem",
                  cursor: "pointer",
                  flex: 1
                }}
                onClick={() => toggleTodo(todo._id, todo.completed)}
              >
                <div 
                  style={{
                    width: "24px",
                    height: "24px",
                    borderRadius: "50%",
                    border: `2px solid ${todo.completed ? 'var(--success-color)' : 'var(--border-color)'}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    transition: "all 0.2s ease"
                  }}
                >
                  {todo.completed && (
                    <div style={{ width: "12px", height: "12px", borderRadius: "50%", backgroundColor: "var(--success-color)" }} />
                  )}
                </div>
                <div style={{ display: "flex", flexDirection: "column" }}>
                  <span 
                    style={{ 
                      fontSize: "1.1rem",
                      color: todo.completed ? "var(--text-secondary)" : "var(--text-primary)",
                      textDecoration: todo.completed ? "line-through" : "none",
                      transition: "all 0.2s ease"
                    }}
                  >
                    {todo.title}
                  </span>
                  <span style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginTop: "2px", opacity: 0.7 }}>
                    {new Date(todo.createdAt).toLocaleString(undefined, { 
                      month: 'short', 
                      day: 'numeric', 
                      hour: 'numeric', 
                      minute: '2-digit' 
                    })}
                  </span>
                </div>
              </div>
              
              <button 
                onClick={() => deleteTodo(todo._id)}
                className="btn-danger"
                style={{
                  border: "none",
                  padding: "0.5rem",
                  borderRadius: "8px",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center"
                }}
                aria-label="Delete Todo"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 6h18"></path>
                  <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path>
                  <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path>
                </svg>
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
