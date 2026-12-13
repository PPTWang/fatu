hexo.extend.generator.register('search', function (locals) {
  console.log('【search generator】开始生成 search.json');
  const posts = locals.posts.sort('-date').map(post => {
    const pureContent = post.content.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ');
    return {
      title: post.title,
      url: post.permalink,
      cover: post.cover || "",
      excerpt: pureContent.slice(0, 120),
      content: pureContent,
      categories: post.categories.map(c => c.name),
      tags: post.tags.map(t => t.name)
    };
  });
  console.log('【search generator】文章数量：', posts.length);
  return {
    path: "search.json",
    data: JSON.stringify(posts)
  }
});
