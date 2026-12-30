import React, { useState } from "react";
import axios from "axios";
import { FiX } from "react-icons/fi";
import { usePostProduct } from "../Redux/Slices/ProductSlice";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import { API_ROOT } from '../config';

const validationSchema = Yup.object({
  description: Yup.string()
    .required("Description is required")
    .min(5, "Description must be at least 5 characters"),
  price: Yup.number().required("Price is required").positive("Price must be greater than 0"),
  image: Yup.mixed().required("Image is required"),
  category: Yup.string().required("Category is required"),
});

// Pass `product` to use this form for editing an existing product
const PostProduct = ({ show, onClose, product, onSaved }) => {
  const user = JSON.parse(localStorage.getItem("user"));
  const token = localStorage.getItem("token");
  const isEdit = !!product;
  const [saving, setSaving] = useState(false);

  const { mutate: postProduct, isLoading, isError, error } = usePostProduct();

  if (!show) return null;

  const updateProduct = async (values) => {
    setSaving(true);
    try {
      await axios.put(
        `${API_ROOT}/api/products/${product.id}`,
        {
          description: values.description,
          price: values.price,
          image: values.image,
          category: values.category,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert("Product updated!");
      onSaved?.();
      onClose();
    } catch (err) {
      console.error("Update error:", err);
      alert(err.response?.data?.message || "Product update failed.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto bg-white p-8 md:p-10" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} className="absolute top-4 right-4 grid h-10 w-10 place-items-center text-xl hover:bg-neutral-100" aria-label="Close">
          <FiX />
        </button>

        <p className="eyebrow mb-3 text-neutral-400">{isEdit ? "My products" : "Sell on LiFlow"}</p>
        <h2 className="mb-8 font-serif text-3xl font-semibold">{isEdit ? "Edit product" : "Post a product"}</h2>

        <Formik
          initialValues={
            isEdit
              ? {
                  description: product.description || "",
                  price: product.price || "",
                  image: product.image || null,
                  category: product.category || "Electronics",
                }
              : { description: "", price: "", image: null, category: "Electronics" }
          }
          validationSchema={validationSchema}
          onSubmit={(values, { resetForm }) => {
            if (!user || !token) {
              alert("Please log in to post a product.");
              return;
            }

            if (isEdit) {
              updateProduct(values);
              return;
            }

            const payload = { ...values, userEmail: user.email };

            postProduct(
              { payload, token },
              {
                onSuccess: () => {
                  alert("Product submitted for approval!");
                  resetForm();
                  onClose();
                },
                onError: (err) => {
                  console.error("Post error:", err);
                  alert(err.message || "Product post failed.");
                },
              }
            );
          }}
        >
          {({ setFieldValue, values }) => (
            <Form className="space-y-5">
              <div>
                <label className="field-label">Description</label>
                <Field as="textarea" name="description" rows={3} placeholder="Product description" className="field resize-none" />
                <ErrorMessage name="description" component="div" className="field-error" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="field-label">Price ($)</label>
                  <Field type="number" name="price" placeholder="0.00" className="field" />
                  <ErrorMessage name="price" component="div" className="field-error" />
                </div>
                <div>
                  <label className="field-label">Category</label>
                  <Field as="select" name="category" className="field">
                    <option value="Electronics">Electronics</option>
                    <option value="Mens Clothing">Mens Clothing</option>
                    <option value="Womens Clothing">Womens Clothing</option>
                  </Field>
                  <ErrorMessage name="category" component="div" className="field-error" />
                </div>
              </div>

              <div>
                <label className="field-label">Image</label>
                <label className="flex cursor-pointer items-center gap-4 border border-dashed border-neutral-300 p-4 hover:border-ink">
                  {values.image ? (
                    <img src={values.image} alt="" className="h-16 w-16 object-cover" />
                  ) : (
                    <span className="grid h-16 w-16 place-items-center bg-cream text-xs text-neutral-400">Image</span>
                  )}
                  <span className="text-sm text-neutral-500">{values.image ? "Change image" : "Choose an image"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(event) => {
                      const file = event.currentTarget.files[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onloadend = () => setFieldValue("image", reader.result);
                        reader.readAsDataURL(file);
                      }
                    }}
                  />
                </label>
                <ErrorMessage name="image" component="div" className="field-error" />
              </div>

              <button type="submit" disabled={isLoading || saving} className="btn-dark w-full">
                {isEdit ? (saving ? "Saving..." : "Save changes") : isLoading ? "Posting..." : "Post product"}
              </button>
            </Form>
          )}
        </Formik>

        {isError && <p className="mt-3 text-center text-sm text-red-600">{error?.message || "Something went wrong."}</p>}

        <button onClick={onClose} className="mt-4 w-full text-center text-xs tracking-[0.15em] text-neutral-500 uppercase hover:text-ink">
          Cancel
        </button>
      </div>
    </div>
  );
};

export default PostProduct;
