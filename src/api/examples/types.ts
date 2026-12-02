/**
 * 模板最小示例接口类型定义
 */

export type ExampleListItem = {
  id: string;
  title: string;
  category: string;
  summary: string;
  updatedAt: string;
};

export type ExampleFormPayload = {
  title: string;
  contact: string;
  remark: string;
};

export type ExampleFormResult = {
  accepted: boolean;
  submittedAt: string;
  echoTitle: string;
};
