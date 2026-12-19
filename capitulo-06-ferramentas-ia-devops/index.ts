// index.ts  (pulumi new aws-typescript;  pulumi preview → equivalente ao terraform plan)
import * as aws from '@pulumi/aws';
const bucket = new aws.s3.BucketV2('logs', { tags: { owner: 'plataforma', env: 'dev' } });
new aws.s3.BucketPublicAccessBlock('logs', {
  bucket: bucket.id, blockPublicAcls: true, blockPublicPolicy: true, ignorePublicAcls: true, restrictPublicBuckets: true
});
export const nome = bucket.id;
