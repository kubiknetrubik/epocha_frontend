/* eslint-disable */
/* tslint:disable */
// @ts-nocheck
/*
 * ---------------------------------------------------------------
 * ## THIS FILE WAS GENERATED VIA SWAGGER-TYPESCRIPT-API        ##
 * ##                                                           ##
 * ## AUTHOR: acacode                                           ##
 * ## SOURCE: https://github.com/acacode/swagger-typescript-api ##
 * ---------------------------------------------------------------
 */

export interface DictListItemDto {
  /** @example 1 */
  id: number;
  /** @example "Словарь Даля" */
  title: string;
  /** @example "http://localhost:9000/media/img-1.jpg" */
  imageUrl: string | null;
  /** @example "1863-01-01" */
  startDate: string | null;
  /** @example "1866-12-31" */
  endDate: string | null;
  /** @example 3 */
  likesCount: number;
  /** 1 — создатель словаря текущий пользователь */
  isMine: 0 | 1;
}

export interface DictListPageDto {
  /**
   * Всего словарей с учётом фильтра
   * @example 94950
   */
  total: number;
  /** @example 1 */
  page: number;
  /** @example 12 */
  limit: number;
  /**
   * Время выполнения запросов к БД, мс
   * @example 3.2
   */
  timeMs: number;
  data: DictListItemDto[];
}

export interface FeedInitDto {
  /**
   * Сколько карточек попало в новую ленту
   * @example 100
   */
  feedSize: number;
  /**
   * ID первой карточки ленты
   * @example 17
   */
  firstId: number;
}

export interface DictFeedDto {
  /** @example 1 */
  id: number;
  /** @example "Словарь Даля" */
  title: string;
  description: string | null;
  imageUrl: string | null;
  videoUrl: string | null;
  /** @example "1863-01-01" */
  startDate: string | null;
  /** @example "1866-12-31" */
  endDate: string | null;
  status: "draft" | "published" | "deleted";
  /** @format date-time */
  publishedAt: string | null;
  /** @example 3 */
  likesCount: number;
  /** 1 — текущий пользователь поставил лайк */
  liked: 0 | 1;
  /** 1 — создатель словаря текущий пользователь */
  isMine: 0 | 1;
  /**
   * ID следующего словаря в ленте сессии
   * @example 2
   */
  nextId: number;
  /**
   * Порядковый номер карточки в ленте сессии (с 0), null - словаря нет в ленте
   * @example 0
   */
  position: number | null;
  /**
   * Размер ленты сессии в Redis
   * @example 100
   */
  feedSize: number;
}

export interface DictDetailDto {
  /** @example 1 */
  id: number;
  /** @example "Словарь Даля" */
  title: string;
  description: string | null;
  imageUrl: string | null;
  videoUrl: string | null;
  /** @example "1863-01-01" */
  startDate: string | null;
  /** @example "1866-12-31" */
  endDate: string | null;
  status: "draft" | "published" | "deleted";
  /** @format date-time */
  publishedAt: string | null;
  /** @example 3 */
  likesCount: number;
  /** 1 — текущий пользователь поставил лайк */
  liked: 0 | 1;
  /** 1 — создатель словаря текущий пользователь */
  isMine: 0 | 1;
}

export interface CreateDictFormDto {
  /**
   * @maxLength 50
   * @example "Словарь Даля"
   */
  title: string;
  /**
   * Изображение: jpeg/png/webp/gif
   * @format binary
   */
  image: File;
  /**
   * Короткое видео: mp4/webm, до 50 МБ
   * @format binary
   */
  video: File;
}

export interface PublishDictDto {
  /**
   * @maxLength 50
   * @example "Толковый словарь живого великорусского языка"
   */
  title: string;
  /** @example "Словарь В. И. Даля, около 200 000 слов" */
  description?: string;
  /**
   * Начало периода, ГГГГ-ММ-ДД
   * @example "1863-01-01"
   */
  startDate?: string;
  /**
   * Конец периода, ГГГГ-ММ-ДД
   * @example "1866-12-31"
   */
  endDate?: string;
}

export interface DeleteResultDto {
  /** @example 1 */
  id: number;
  /** @example "Словарь с ID 1 удалён" */
  message: string;
}

export interface LikeDictDto {
  /**
   * 1 — поставить лайк, 0 — снять
   * @example 1
   */
  like: 0 | 1;
}

export interface LikeResultDto {
  /** @example 1 */
  dictId: number;
  /** @example 1 */
  liked: 0 | 1;
  /** @example 3 */
  likesCount: number;
}

export interface RegisterDto {
  /**
   * @minLength 3
   * @maxLength 20
   * @example "pupa"
   */
  username: string;
  /**
   * @minLength 4
   * @example "lupa"
   */
  password: string;
}

export interface UserResponseDto {
  /** @example 2 */
  id: number;
  /** @example "pupa" */
  username: string;
}

export interface LoginDto {
  /** @example "pupa" */
  username: string;
  /** @example "lupa" */
  password: string;
}

export interface MessageDto {
  /** @example "Сессия завершена" */
  message: string;
}

import type {
  AxiosInstance,
  AxiosRequestConfig,
  AxiosResponse,
  HeadersDefaults,
  ResponseType,
} from "axios";
import axios from "axios";

export type QueryParamsType = Record<string | number, any>;

export interface FullRequestParams
  extends Omit<AxiosRequestConfig, "data" | "params" | "url" | "responseType"> {
  /** set parameter to `true` for call `securityWorker` for this request */
  secure?: boolean;
  /** request path */
  path: string;
  /** content type of request body */
  type?: ContentType;
  /** query params */
  query?: QueryParamsType;
  /** format of response (i.e. response.json() -> format: "json") */
  format?: ResponseType;
  /** request body */
  body?: unknown;
}

export type RequestParams = Omit<
  FullRequestParams,
  "body" | "method" | "query" | "path"
>;

export interface ApiConfig<SecurityDataType = unknown>
  extends Omit<AxiosRequestConfig, "data" | "cancelToken"> {
  securityWorker?: (
    securityData: SecurityDataType | null,
  ) => Promise<AxiosRequestConfig | void> | AxiosRequestConfig | void;
  secure?: boolean;
  format?: ResponseType;
}

export enum ContentType {
  Json = "application/json",
  JsonApi = "application/vnd.api+json",
  FormData = "multipart/form-data",
  UrlEncoded = "application/x-www-form-urlencoded",
  Text = "text/plain",
}

export class HttpClient<SecurityDataType = unknown> {
  public instance: AxiosInstance;
  private securityData: SecurityDataType | null = null;
  private securityWorker?: ApiConfig<SecurityDataType>["securityWorker"];
  private secure?: boolean;
  private format?: ResponseType;

  constructor({
    securityWorker,
    secure,
    format,
    ...axiosConfig
  }: ApiConfig<SecurityDataType> = {}) {
    this.instance = axios.create({
      ...axiosConfig,
      baseURL: axiosConfig.baseURL || "",
    });
    this.secure = secure;
    this.format = format;
    this.securityWorker = securityWorker;
  }

  public setSecurityData = (data: SecurityDataType | null) => {
    this.securityData = data;
  };

  protected mergeRequestParams(
    params1: AxiosRequestConfig,
    params2?: AxiosRequestConfig,
  ): AxiosRequestConfig {
    const method = params1.method || (params2 && params2.method);

    return {
      ...this.instance.defaults,
      ...params1,
      ...(params2 || {}),
      headers: {
        ...((method &&
          this.instance.defaults.headers[
            method.toLowerCase() as keyof HeadersDefaults
          ]) ||
          {}),
        ...(params1.headers || {}),
        ...((params2 && params2.headers) || {}),
      },
    };
  }

  protected stringifyFormItem(formItem: unknown) {
    if (typeof formItem === "object" && formItem !== null) {
      return JSON.stringify(formItem);
    } else {
      return `${formItem}`;
    }
  }

  protected createFormData(input: Record<string, unknown>): FormData {
    if (input instanceof FormData) {
      return input;
    }
    return Object.keys(input || {}).reduce((formData, key) => {
      const property = input[key];
      const propertyContent: any[] =
        property instanceof Array ? property : [property];

      for (const formItem of propertyContent) {
        const isFileType = formItem instanceof Blob || formItem instanceof File;
        formData.append(
          key,
          isFileType ? formItem : this.stringifyFormItem(formItem),
        );
      }

      return formData;
    }, new FormData());
  }

  public request = async <T = any, _E = any>({
    secure,
    path,
    type,
    query,
    format,
    body,
    ...params
  }: FullRequestParams): Promise<AxiosResponse<T>> => {
    const secureParams =
      ((typeof secure === "boolean" ? secure : this.secure) &&
        this.securityWorker &&
        (await this.securityWorker(this.securityData))) ||
      {};
    const requestParams = this.mergeRequestParams(params, secureParams);
    const responseFormat = format || this.format || undefined;

    if (
      type === ContentType.FormData &&
      body &&
      body !== null &&
      typeof body === "object"
    ) {
      body = this.createFormData(body as Record<string, unknown>);
    }

    if (
      type === ContentType.Text &&
      body &&
      body !== null &&
      typeof body !== "string"
    ) {
      body = JSON.stringify(body);
    }

    return this.instance.request({
      ...requestParams,
      headers: {
        ...(requestParams.headers || {}),
        ...(type ? { "Content-Type": type } : {}),
      },
      params: query,
      responseType: responseFormat,
      data: body,
      url: path,
    });
  };
}

/**
 * @title Epocha API — словари архаизмов
 * @version 4.0
 * @contact
 *
 * Веб-сервис публикации исторических словарей архаизмов. Гостю доступно только чтение (список и лента). Для методов создателя выполните POST /api/users/login: браузер сохранит куку sessionId, и Swagger будет отправлять её автоматически. В Insomnia/Postman передавайте её заголовком Cookie: sessionId=<значение>.
 */
export class Api<
  SecurityDataType extends unknown,
> extends HttpClient<SecurityDataType> {
  dicts = {
    /**
     * @description Доступно гостю. Пагинация: page (с 1) и limit (до 100). Сортировка по нижней дате. В ответе total - всего словарей с учётом фильтра, timeMs - время запросов к БД. Для авторизованного пользователя isMine = 1 у его словарей.
     *
     * @tags Словари архаизмов
     * @name List
     * @summary Страница опубликованных словарей с фильтром по startDate
     * @request GET:/api/dicts
     */
    list: (
      query?: {
        /**
         * Нижняя граница периода: словари с startDate >= значения
         * @example "1700-01-01"
         */
        startDate?: string;
        /**
         * Номер страницы, начиная с 1
         * @default 1
         * @example 1
         */
        page?: number;
        /**
         * Размер страницы (не больше 100)
         * @default 12
         * @example 12
         */
        limit?: number;
      },
      params: RequestParams = {},
    ) =>
      this.request<DictListPageDto, any>({
        path: `/api/dicts`,
        method: "GET",
        query: query,
        format: "json",
        ...params,
      }),

    /**
     * @description Создатель берётся из сессии. Для нового черновика оба файла обязательны.
     *
     * @tags Словари архаизмов
     * @name Create
     * @summary Создать черновик (или обновить существующий) с изображением и видео
     * @request POST:/api/dicts
     * @secure
     */
    create: (data: CreateDictFormDto, params: RequestParams = {}) =>
      this.request<DictDetailDto, void>({
        path: `/api/dicts`,
        method: "POST",
        body: data,
        secure: true,
        type: ContentType.FormData,
        format: "json",
        ...params,
      }),

    /**
     * @description Вызывается при загрузке приложения. Сессия ленты - кука feedId (выдаётся автоматически, авторизация не нужна). В Redis ключ feed:<feedId> - список id, индекс - порядковый номер карточки.
     *
     * @tags Словари архаизмов
     * @name InitFeed
     * @summary Сформировать ленту сессии: 100 случайных неповторяющихся словарей в Redis
     * @request POST:/api/dicts/feed
     */
    initFeed: (params: RequestParams = {}) =>
      this.request<FeedInitDto, any>({
        path: `/api/dicts/feed`,
        method: "POST",
        format: "json",
        ...params,
      }),

    /**
     * @description Доступно гостю. Без id - первая карточка ленты. После 100-й карточки next=true формирует новые 100. Для авторизованного пользователя liked = 1, если он поставил лайк.
     *
     * @tags Словари архаизмов
     * @name Feed
     * @summary Лента сессии из Redis: словарь по id, с next=true - следующий в ленте
     * @request GET:/api/dicts/feed
     */
    feed: (
      query?: {
        /**
         * ID словаря. Без id - первая карточка ленты сессии из Redis
         * @example 1
         */
        id?: number;
        /**
         * true - вернуть словарь, следующий за id в ленте сессии
         * @example true
         */
        next?: boolean;
      },
      params: RequestParams = {},
    ) =>
      this.request<DictFeedDto, void>({
        path: `/api/dicts/feed`,
        method: "GET",
        query: query,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Словари архаизмов
     * @name Draft
     * @summary Черновик текущего пользователя
     * @request GET:/api/dicts/draft
     * @secure
     */
    draft: (params: RequestParams = {}) =>
      this.request<DictDetailDto, void>({
        path: `/api/dicts/draft`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Словари архаизмов
     * @name Publish
     * @summary Опубликовать свой черновик (draft → published)
     * @request PUT:/api/dicts/{id}/publish
     * @secure
     */
    publish: (id: number, data: PublishDictDto, params: RequestParams = {}) =>
      this.request<DictDetailDto, void>({
        path: `/api/dicts/${id}/publish`,
        method: "PUT",
        body: data,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Словари архаизмов
     * @name Remove
     * @summary Удалить свой словарь (soft delete: status = deleted)
     * @request DELETE:/api/dicts/{id}
     * @secure
     */
    remove: (id: number, params: RequestParams = {}) =>
      this.request<DeleteResultDto, void>({
        path: `/api/dicts/${id}`,
        method: "DELETE",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Словари архаизмов
     * @name Like
     * @summary Поставить (like = 1) или снять (like = 0) лайк
     * @request POST:/api/dicts/{id}/like
     * @secure
     */
    like: (id: number, data: LikeDictDto, params: RequestParams = {}) =>
      this.request<LikeResultDto, void>({
        path: `/api/dicts/${id}/like`,
        method: "POST",
        body: data,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),
  };
  users = {
    /**
     * No description
     *
     * @tags Пользователи
     * @name Register
     * @summary Регистрация нового пользователя
     * @request POST:/api/users/register
     */
    register: (data: RegisterDto, params: RequestParams = {}) =>
      this.request<UserResponseDto, void>({
        path: `/api/users/register`,
        method: "POST",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * @description Ответ содержит заголовок Set-Cookie: sessionId=…; HttpOnly.
     *
     * @tags Пользователи
     * @name Login
     * @summary Аутентификация: создаёт сессию в Redis и ставит куку sessionId
     * @request POST:/api/users/login
     */
    login: (data: LoginDto, params: RequestParams = {}) =>
      this.request<UserResponseDto, void>({
        path: `/api/users/login`,
        method: "POST",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Пользователи
     * @name Logout
     * @summary Деавторизация: удаляет сессию из Redis и куку
     * @request POST:/api/users/logout
     * @secure
     */
    logout: (params: RequestParams = {}) =>
      this.request<MessageDto, any>({
        path: `/api/users/logout`,
        method: "POST",
        secure: true,
        format: "json",
        ...params,
      }),
  };
}
