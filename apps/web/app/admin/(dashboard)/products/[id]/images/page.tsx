import ProductImagesEditor from '../../ProductImagesEditor';

export default async function ProductImagesPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const productId = parseInt(id, 10);

  if (isNaN(productId)) {
    return (
      <div className="text-center py-20 text-red-500 font-medium">
        ID sản phẩm không hợp lệ.
      </div>
    );
  }

  return <ProductImagesEditor productId={productId} />;
}
