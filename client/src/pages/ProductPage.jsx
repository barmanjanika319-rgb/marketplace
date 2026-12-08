import { useEffect } from "react";
import { useParams } from "react-router-dom";
import ProductDetail from "./ProductDetail";
import RelatedProducts from "../RelatedProducts";

export default function ProductPage() {
  const { id } = useParams();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  return (
    <>
      <ProductDetail key={id} />
      <div className="page related-wrap">
        <RelatedProducts productId={id} />
      </div>
    </>
  );
}