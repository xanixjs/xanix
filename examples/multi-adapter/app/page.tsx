export default function HomePage() {
  return (
    <div>
      <h1>React Page (/)</h1>
      <p>
        Xanix lets different routes in the same project use different UI
        adapters by file extension:
      </p>
      <ul>
        <li>
          <code>app/page.tsx</code> &rarr; React
        </li>
        <li>
          <code>app/report/page.ejs</code> &rarr; EJS
        </li>
        <li>
          <code>app/notice/page.hbs</code> &rarr; Handlebars
        </li>
      </ul>
    </div>
  );
}
