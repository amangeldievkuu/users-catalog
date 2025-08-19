// import { ApolloClient, InMemoryCache, HttpLink } from '@apollo/client';

// export const apolloClient = new ApolloClient({
//   link: new HttpLink({ uri: 'http://localhost:4000/graphql' }),
//   cache: new InMemoryCache(),
// });


import { ApolloClient, InMemoryCache, HttpLink } from '@apollo/client';

const uri =
  import.meta.env.DEV
    ? 'http://localhost:4000/graphql'  
    : '/api/graphql';                   

export const apolloClient = new ApolloClient({
  link: new HttpLink({ uri }),
  cache: new InMemoryCache(),
});
