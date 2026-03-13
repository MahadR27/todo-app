import { useQuery, useMutation, gql } from '@apollo/client';
import { useState } from 'react';

const GET_TODOS = gql`
  query GetTodos {
    getTodos {
      id
      name
      description
      completed
    }
  }
`;

const ADD_TODO = gql`
  mutation AddTodo($name: String!, $description: String) {
    addTodo(name: $name, description: $description) {
      id
      name
      description
      completed
    }
  }
`;

const TOGGLE_TODO = gql`
  mutation ToggleTodo($id: ID!) {
    toggleTodo(id: $id) {
      id
      completed
    }
  }
`;

function TodoList() {
  const { loading, error, data } = useQuery(GET_TODOS);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const [addTodo] = useMutation(ADD_TODO, {
    refetchQueries: [{ query: GET_TODOS }],
  });

  const [toggleTodo] = useMutation(TOGGLE_TODO, {
    refetchQueries: [{ query: GET_TODOS }],
  });

  if (loading) return <p>Loading...</p>;
  if (error) return <p>Error loading todos</p>;

  return (
    <div>
      <h2>Add Todo</h2>

      <input
        placeholder="Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />

      <input
        placeholder="Description"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
      />

      <button
        onClick={() => {
          addTodo({ variables: { name, description } });
          setName('');
          setDescription('');
        }}
      >
        Add Todo
      </button>

      <h2>Todos</h2>

      <ul>
        {data.getTodos.map((todo) => (
          <li key={todo.id}>
            {todo.name} - {todo.description} - {todo.completed ? "Done" : "Pending"}
            <button onClick={() => toggleTodo({ variables: { id: todo.id } })}>
              Complete
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default TodoList;