export default function BlogPostPage(props: {
  id: string;
  title: string;
  body: string;
}) {
  return (
    <article>
      <h1>{props.title}</h1>
      <p>{props.body}</p>
      <p>
        Slug param: <code>{props.id}</code>
      </p>
    </article>
  );
}
