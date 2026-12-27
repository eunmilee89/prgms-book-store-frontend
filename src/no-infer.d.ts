// TS 5.4 내장 타입. TS 4.9에는 없어 react-query 결과가 any로 추론되므로 직접 선언한다
// (TypeScript를 5.4 이상으로 올리면 이 파일은 삭제)
type NoInfer<T> = [T][T extends any ? 0 : never];
