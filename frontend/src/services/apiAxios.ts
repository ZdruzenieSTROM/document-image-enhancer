import axios from 'axios'

import {apiRequestInterceptor, apiResponseErrorInterceptor} from './apiInterceptor'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:8000/api/v1/'

export const createApiClient = () => {
  const instance = axios.create({
    baseURL: API_BASE_URL,
    withCredentials: true,
    withXSRFToken: true,
    xsrfCookieName: 'csrftoken',
    xsrfHeaderName: 'X-CSRFToken',
  })

  instance.interceptors.request.use(apiRequestInterceptor)
  instance.interceptors.response.use((response) => response, apiResponseErrorInterceptor)

  return instance
}

export const apiAxios = createApiClient()
