import axios from "axios";
import config from "../config";

const api = axios.create({
  baseURL: config.apiUrl,
});

api.interceptors.request.use((reqConfig) => {
  const token = localStorage.getItem("accessToken");
  if (token) {
    reqConfig.headers.Authorization = `Bearer ${token}`;
  }
  return reqConfig;
});

// Auto-refresh token on 401
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !originalRequest.url.includes("/login") &&
      !originalRequest.url.includes("/refresh-token")
    ) {
      originalRequest._retry = true;
      try {
        const refreshToken = localStorage.getItem("refreshToken");
        const { data } = await axios.post(
          `${config.apiUrl}/users/refresh-token`,
          { refreshToken },
        );

        localStorage.setItem("accessToken", data.accessToken);
        localStorage.setItem("refreshToken", data.refreshToken);

        originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
        window.location.href = "/login";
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
