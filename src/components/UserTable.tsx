import type { User } from '../types';
import { format } from 'date-fns';

export function UserTable({ users }: { users: User[] }) {
  return (
    <table style={{ width:'100%', borderCollapse:'collapse' }}>
      <thead>
        <tr>
          {['ID','Name','Email','Country','Registered'].map(h => (
            <th key={h} style={{ textAlign:'left', padding:'8px 6px', borderBottom:'1px solid #ddd' }}>{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {users.map(u => (
          <tr key={u.id}>
            <td style={{ padding:'8px 6px', borderBottom:'1px solid #f0f0f0' }}>{u.id.slice(0,8)}</td>
            <td style={{ padding:'8px 6px', borderBottom:'1px solid #f0f0f0' }}>{u.name}</td>
            <td style={{ padding:'8px 6px', borderBottom:'1px solid #f0f0f0' }}>{u.email}</td>
            <td style={{ padding:'8px 6px', borderBottom:'1px solid #f0f0f0' }}>{u.country}</td>
            <td style={{ padding:'8px 6px', borderBottom:'1px solid #f0f0f0' }}>
              {format(new Date(u.registeredAt), 'yyyy-MM-dd')}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
