// src/utils/dataTransform.ts
import { camelCase, snakeCase, isObject, isArray } from 'lodash';

/**
 * 객체의 모든 키를 camelCase로 변환하는 함수 (재귀적으로 동작)
 * @param data 변환할 객체 또는 배열
 * @returns 키가 camelCase로 변환된 새로운 객체 또는 배열
 */
export const keysToCamel = <T>(data: any): T => {
  if (isArray(data)) {
    return data.map(item => keysToCamel(item)) as any;
  }

  if (isObject(data) && data !== null && !(data instanceof Date)) {
    return Object.keys(data).reduce((acc, key) => {
      const newKey = camelCase(key);
      const value = data[key];
      acc[newKey] = isObject(value) ? keysToCamel(value) : value;
      return acc;
    }, {} as any);
  }

  return data;
};

/**
 * 객체의 모든 키를 snake_case로 변환하는 함수 (재귀적으로 동작)
 * @param data 변환할 객체 또는 배열
 * @returns 키가 snake_case로 변환된 새로운 객체 또는 배열
 */
export const keysToSnake = <T>(data: any): T => {
  if (isArray(data)) {
    return data.map(item => keysToSnake(item)) as any;
  }

  if (isObject(data) && data !== null && !(data instanceof Date)) {
    return Object.keys(data).reduce((acc, key) => {
      const newKey = snakeCase(key);
      const value = data[key];
      acc[newKey] = isObject(value) ? keysToSnake(value) : value;
      return acc;
    }, {} as any);
  }

  return data;
};
