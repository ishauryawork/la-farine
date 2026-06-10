export function skeletonProductCard() {
  return `
    <div class="skeleton-card" style="background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 0 .5px rgba(0,0,0,.14),0 1px 1px rgba(0,0,0,.24)">
      <div style="aspect-ratio:1/1;background:linear-gradient(90deg,#f0ece6 25%,#e8e2d8 50%,#f0ece6 75%);background-size:200% 100%;animation:shimmer 1.5s infinite"></div>
      <div style="padding:2rem;display:flex;flex-direction:column;gap:8px">
        <div style="height:12px;width:60px;border-radius:4px;background:linear-gradient(90deg,#f0ece6 25%,#e8e2d8 50%,#f0ece6 75%);background-size:200% 100%;animation:shimmer 1.5s infinite"></div>
        <div style="height:16px;width:80%;border-radius:4px;background:linear-gradient(90deg,#f0ece6 25%,#e8e2d8 50%,#f0ece6 75%);background-size:200% 100%;animation:shimmer 1.5s infinite"></div>
        <div style="height:13px;width:60%;border-radius:4px;background:linear-gradient(90deg,#f0ece6 25%,#e8e2d8 50%,#f0ece6 75%);background-size:200% 100%;animation:shimmer 1.5s infinite"></div>
        <div style="display:flex;justify-content:space-between;margin-top:8px">
          <div style="height:18px;width:60px;border-radius:4px;background:linear-gradient(90deg,#f0ece6 25%,#e8e2d8 50%,#f0ece6 75%);background-size:200% 100%;animation:shimmer 1.5s infinite"></div>
          <div style="height:32px;width:60px;border-radius:9999px;background:linear-gradient(90deg,#f0ece6 25%,#e8e2d8 50%,#f0ece6 75%);background-size:200% 100%;animation:shimmer 1.5s infinite"></div>
        </div>
      </div>
    </div>
  `;
}

export function skeletonTestimonial() {
  return `
    <div style="background:#fff;border-radius:12px;padding:2.4rem;box-shadow:0 0 .5px rgba(0,0,0,.14),0 1px 1px rgba(0,0,0,.24);display:flex;flex-direction:column;gap:12px">
      <div style="display:flex;gap:4px">
        ${'<div style="width:14px;height:14px;border-radius:2px;background:linear-gradient(90deg,#f0ece6 25%,#e8e2d8 50%,#f0ece6 75%);background-size:200% 100%;animation:shimmer 1.5s infinite"></div>'.repeat(5)}
      </div>
      <div style="height:14px;width:90%;border-radius:4px;background:linear-gradient(90deg,#f0ece6 25%,#e8e2d8 50%,#f0ece6 75%);background-size:200% 100%;animation:shimmer 1.5s infinite"></div>
      <div style="height:14px;width:70%;border-radius:4px;background:linear-gradient(90deg,#f0ece6 25%,#e8e2d8 50%,#f0ece6 75%);background-size:200% 100%;animation:shimmer 1.5s infinite"></div>
      <div style="height:1px;background:#eee;margin:8px 0"></div>
      <div style="display:flex;justify-content:space-between">
        <div style="height:14px;width:80px;border-radius:4px;background:linear-gradient(90deg,#f0ece6 25%,#e8e2d8 50%,#f0ece6 75%);background-size:200% 100%;animation:shimmer 1.5s infinite"></div>
        <div style="height:12px;width:60px;border-radius:4px;background:linear-gradient(90deg,#f0ece6 25%,#e8e2d8 50%,#f0ece6 75%);background-size:200% 100%;animation:shimmer 1.5s infinite"></div>
      </div>
    </div>
  `;
}

export function skeletonGallery() {
  return `
    <div style="border-radius:12px;overflow:hidden;box-shadow:0 0 .5px rgba(0,0,0,.14),0 1px 1px rgba(0,0,0,.24)">
      <div style="aspect-ratio:4/3;background:linear-gradient(90deg,#f0ece6 25%,#e8e2d8 50%,#f0ece6 75%);background-size:200% 100%;animation:shimmer 1.5s infinite"></div>
    </div>
  `;
}

export function skeletonBlogCard() {
  return `
    <div style="background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 0 .5px rgba(0,0,0,.14),0 1px 1px rgba(0,0,0,.24)">
      <div style="aspect-ratio:3/2;background:linear-gradient(90deg,#f0ece6 25%,#e8e2d8 50%,#f0ece6 75%);background-size:200% 100%;animation:shimmer 1.5s infinite"></div>
      <div style="padding:2rem;display:flex;flex-direction:column;gap:8px">
        <div style="height:12px;width:50px;border-radius:9999px;background:linear-gradient(90deg,#f0ece6 25%,#e8e2d8 50%,#f0ece6 75%);background-size:200% 100%;animation:shimmer 1.5s infinite"></div>
        <div style="height:18px;width:80%;border-radius:4px;background:linear-gradient(90deg,#f0ece6 25%,#e8e2d8 50%,#f0ece6 75%);background-size:200% 100%;animation:shimmer 1.5s infinite"></div>
        <div style="height:13px;width:60%;border-radius:4px;background:linear-gradient(90deg,#f0ece6 25%,#e8e2d8 50%,#f0ece6 75%);background-size:200% 100%;animation:shimmer 1.5s infinite"></div>
      </div>
    </div>
  `;
}

export function injectSkeletonKeyframes() {
  if (document.getElementById('skeleton-keyframes')) return;
  const style = document.createElement('style');
  style.id = 'skeleton-keyframes';
  style.textContent = '@keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}';
  document.head.appendChild(style);
}

export function showSkeletons(container, type, count = 4) {
  if (!container) return;
  injectSkeletonKeyframes();
  const templates = { product: skeletonProductCard, testimonial: skeletonTestimonial, gallery: skeletonGallery, blog: skeletonBlogCard };
  const fn = templates[type] || skeletonProductCard;
  container.innerHTML = Array(count).fill(null).map(() => fn()).join('');
}

export function hideSkeletons(container) {
  if (container) container.querySelectorAll('.skeleton-card').forEach(el => el.remove());
}
