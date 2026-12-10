import { Render, type Data } from '@puckeditor/core';
import { puckConfig } from '@/puck/config';

export default function CmsRenderView({ data }: { data: Data }) {
  return <Render config={puckConfig} data={data} />;
}
