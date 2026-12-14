export default function AdminUsersPage() {
  return (
    <div className="admin-card">
      <h1>Admin Users (/users)</h1>
      <p>This route exists only inside apps/admin.</p>
      <p>If a non-admin visits /users, they get a 404 from the user layout.</p>
    </div>
  );
}
