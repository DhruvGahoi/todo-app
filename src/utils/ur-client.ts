import { createClient, fetchExchange, gql } from 'urql';
import { cacheExchange } from '@urql/exchange-graphcache';

const HASURA_ENDPOINT = 'https://enhanced-tapir-95.hasura.app/v1/graphql';

export const TODOS_QUERY = gql`
  query GetTodos {
    todos(order_by: { created_at: desc }) {
      id
      title
      completed
    }
  }
`;

const cache = cacheExchange({
  keys: {
    todos: (data) => data.id != null ? String(data.id) : null,
  },
  updates: {
    Mutation: {
      insert_todos_one: (result, _args, cache, _info) => {
        if (result.insert_todos_one) {
          cache.updateQuery({ query: TODOS_QUERY }, (data: any) => {
            if (data && data.todos) {
              data.todos.unshift(result.insert_todos_one);
              return data;
            }
            return null;
          });
        }
      },
      delete_todos: (_result, _args, cache, _info) => {
        cache.invalidate({ __typename: 'Query', fieldName: 'todos' });
      }
    },
  },
});

export const client = createClient({
  url: HASURA_ENDPOINT,
  exchanges: [cache, fetchExchange],
  fetchOptions: {
    headers: {
      'x-hasura-admin-secret': 'whsa433cvceR1C5Wn3Tm4rMK91FqsvgTDWH7zqzqcKaJK1TUC1d1qNPUN8fv4Vhp'
    }
  }
});