import apiClient from "./interceptor";

// Backend returns 400 "No ... Found" when a list is empty -> treat as []
const list = async (request) => {
  try {
    const res = await request();
    return res.data.data ?? [];
  } catch (err) {
    const msg = err.response?.data?.message || "";
    if (err.response?.status === 400 && /^no /i.test(msg)) return [];
    throw err;
  }
};
const unwrap = (promise) => promise.then((res) => res.data.data);

export const errMsg = (err) =>
  err?.response?.data?.message || err?.message || "Something went wrong";

// Organization
export const getCompanies = () => list(() => apiClient.get("/organization/get-companies"));
export const createCompany = (body) => unwrap(apiClient.post("/organization/create-organization", body));

// Product (create = multipart/form-data)
export const getProducts = () => list(() => apiClient.get("/product/get-product"));
export const createProduct = (formData) => unwrap(apiClient.post("/product/create", formData));

// Framework (admin only)
export const getFrameworks = () => list(() => apiClient.get("/framework/frameworks"));
export const createFramework = (body) => unwrap(apiClient.post("/framework/create", body));
