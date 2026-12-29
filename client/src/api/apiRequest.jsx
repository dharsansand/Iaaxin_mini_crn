import axios from "axios";
import config from "../config";

const api = axios.create({
  baseURL: config.apiUrl,
});

let refreshPromise = null;

const clearAuthAndRedirect = () => {
  localStorage.removeItem("accessToken");
  localStorage.removeItem("refreshToken");
  localStorage.removeItem("user");
  if (window.location.pathname !== "/login") {
    window.location.replace("/login");
  }
};

api.interceptors.request.use((reqConfig) => {
  const token = localStorage.getItem("accessToken");
  if (token) {
    reqConfig.headers.Authorization = `Bearer ${token}`;
  }
  return reqConfig;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !originalRequest.url?.includes("/login") &&
      !originalRequest.url?.includes("/refresh-token")
    ) {
      originalRequest._retry = true;

      const refreshToken = localStorage.getItem("refreshToken");
      if (!refreshToken) {
        clearAuthAndRedirect();
        return Promise.reject(error);
      }

      try {
        if (!refreshPromise) {
          refreshPromise = axios
            .post(`${config.apiUrl}/users/refresh-token`, { refreshToken })
            .then(({ data }) => {
              localStorage.setItem("accessToken", data.accessToken);
              localStorage.setItem("refreshToken", data.refreshToken);
              return data.accessToken;
            })
            .finally(() => {
              refreshPromise = null;
            });
        }

        const newAccessToken = await refreshPromise;
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        clearAuthAndRedirect();
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  },
);

export const axiosInstance = async (method, endpoint, payload) => {
  const res = await api({
    method,
    url: endpoint,
    data: payload,
  });
  return res;
};

export const getData = async (modelName) => {
  return await axiosInstance("get", `${config.apiUrl}/${modelName}`);
};

export const getOneData = async (modelName, id) => {
  return await axiosInstance("get", `${config.apiUrl}/${modelName}/${id}`);
};

export const postData = async (modelName, payload) => {
  return await axiosInstance("post", `${config.apiUrl}/${modelName}`, payload);
};

export const postOneData = async (modelName, payload, id) => {
  return await axiosInstance(
    "put",
    `${config.apiUrl}/${modelName}/${id}`,
    payload,
  );
};

export const deleteData = async (modelName, id) => {
  return await axiosInstance("delete", `${config.apiUrl}/${modelName}/${id}`);
};

export default api;
