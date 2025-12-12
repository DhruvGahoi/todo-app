import { useQuery, useMutation, gql } from 'urql';
import { useState } from 'react';
import { TODOS_QUERY } from './utils/ur-client';

const ADD_TODO = gql`
  mutation AddTodo($title: String!) {
    insert_todos_one(object: { title: $title }) {
      id
      title
      completed
      created_at
    }
  }
`;

const UPDATE_TODO = gql`
  mutation UpdateTodo($id: Int!, $completed: Boolean!) {
    update_todos_by_pk(pk_columns: { id: $id }, _set: { completed: $completed }) {
      id
      completed
    }
  }
`;

const DELETE_TODO = gql`
  mutation DeleteTodo($id: Int!) {
    delete_todos_by_pk(id: $id) {
      id
    }
  }
`;

const BULK_DELETE = gql`
  mutation BulkDelete {
    delete_todos(where: { completed: { _eq: true } }) {
      affected_rows
    }
  }
`;

interface Todo {
  id: number;
  title: string;
  completed: boolean;
}

export default function App() {
  const [{ data, fetching, error }] = useQuery({ query: TODOS_QUERY });
  
  const [, addTodo] = useMutation(ADD_TODO);
  const [, updateTodo] = useMutation(UPDATE_TODO);
  const [, deleteTodo] = useMutation(DELETE_TODO);
  const [{ fetching: bulkDeleting }, bulkDelete] = useMutation(BULK_DELETE);

  const [newTitle, setNewTitle] = useState('');

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    await addTodo({ title: newTitle });
    setNewTitle('');
  };

  const handleToggle = (id: number, currentStatus: boolean) => {
    updateTodo({ id, completed: !currentStatus });
  };

  const handleDelete = (id: number) => {
    deleteTodo({ id });
  };

  if (fetching) return <div className="text-center">Loading...</div>;
  if (error) return <div className="text-red-500 text-center">Error: {error.message}</div>;

  const todos: Todo[] = data?.todos || [];
  const completedCount = todos.filter(t => t.completed).length;

  return (
    <div className="w-full max-w-md bg-white rounded-xl shadow-lg overflow-hidden">
      <div className="bg-blue-600 p-6 text-white">
        <h1 className="text-2xl font-bold">My Tasks</h1>
        <p className="text-blue-100 text-sm">{todos.length} tasks total</p>
      </div>

      <div className="p-4 border-b">
        <form onSubmit={handleAdd} className="flex gap-2">
          <input
            type="text"
            className="flex-1 p-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="What needs to be done?"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
          />
          <button 
            type="submit" 
            disabled={!newTitle}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50"
          >
            Add
          </button>
        </form>
      </div>

      <ul className="max-h-96 overflow-y-auto">
        {todos.map((todo) => (
          <li key={todo.id} className="flex items-center justify-between p-4 border-b last:border-b-0 hover:bg-gray-50 group">
            <div className="flex items-center gap-3">
              <input 
                type="checkbox" 
                checked={todo.completed}
                onChange={() => handleToggle(todo.id, todo.completed)}
                className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500 cursor-pointer"
              />
              <span className={`text-lg ${todo.completed ? 'line-through text-gray-400' : 'text-gray-700'}`}>
                {todo.title}
              </span>
            </div>
            
            <button 
              onClick={() => handleDelete(todo.id)}
              className="text-red-400 opacity-0 group-hover:opacity-100 transition-opacity hover:text-red-600"
              title="Delete task"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            </button>
          </li>
        ))}
      </ul>

      {completedCount > 0 && (
        <div className="p-4 bg-gray-50 flex justify-end">
          <button 
            onClick={() => bulkDelete()}
            disabled={bulkDeleting}
            className="text-sm text-red-600 hover:text-red-800 underline flex items-center gap-1"
          >
            {bulkDeleting ? 'Clearing...' : `Clear ${completedCount} completed tasks`}
          </button>
        </div>
      )}
    </div>
  );
}