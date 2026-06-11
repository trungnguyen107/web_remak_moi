import ArticleEditor from '../ArticleEditor';

export default async function ArticleEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const articleId = parseInt(id, 10);

  if (isNaN(articleId)) {
    return (
      <div className="text-center py-20 text-red-500 font-medium">
        ID bài viết không hợp lệ.
      </div>
    );
  }

  return <ArticleEditor articleId={articleId} />;
}
