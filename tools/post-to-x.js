const { TwitterApi } = require('twitter-api-v2');

async function postToX(text) {
  const client = new TwitterApi({
    appKey: process.env.X_API_KEY,
    appSecret: process.env.X_API_SECRET,
    accessToken: process.env.X_ACCESS_TOKEN,
    accessSecret: process.env.X_ACCESS_SECRET,
  });
  const { data } = await client.v2.tweet(text);
  console.log(`✅ X 分享成功，推文 ID: ${data.id}`);
  return data;
}

async function main() {
  const dryRun = process.argv.includes('--dry-run');
  const text = '测试推文：来自 fatu.cn 的自动分享';
  if (dryRun) {
    console.log('[dry-run] 将发送：', text);
    return;
  }
  try {
    await postToX(text);
  } catch (err) {
  console.error('❌ X 分享失败');
  console.error('  错误类型:', err.type || err.constructor.name);
  console.error('  错误消息:', err.message);
  if (err.code) console.error('  HTTP 状态码:', err.code);
  if (err.data) console.error('  API 返回:', JSON.stringify(err.data, null, 2));
  if (err.errors) console.error('  API 错误详情:', err.errors);
  }
}

if (require.main === module) {
  main();
}

module.exports = { postToX };