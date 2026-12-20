const config=window.CHARGERX_SUPABASE;
document.head.insertAdjacentHTML('beforeend','<link rel="stylesheet" href="/assets/admin-nav.css">');
const client=window.supabase.createClient(config.url,config.publishableKey);
const money=value=>`₾ ${Number(value).toLocaleString('ka-GE')}`;
const loginForm=document.querySelector('[data-admin-login]');

if(loginForm){client.auth.getSession().then(({data})=>{if(data.session)location.replace('/admin/')});loginForm.addEventListener('submit',async event=>{event.preventDefault();const button=loginForm.querySelector('button'),message=loginForm.querySelector('[data-message]');button.disabled=true;message.textContent='მოწმდება…';const form=new FormData(loginForm);const {error}=await client.auth.signInWithPassword({email:form.get('email'),password:form.get('password')});if(error){message.textContent='ელფოსტა ან პაროლი არასწორია.';button.disabled=false;return}location.replace('/admin/')})}

const adminRoot=document.querySelector('[data-admin-products]');
let editingId=null;
async function requireAdmin(){const {data:{session}}=await client.auth.getSession();if(!session){location.replace('/login/');return null}document.querySelector('[data-admin-email]').textContent=session.user.email;return session}
async function fallbackCatalog(){if(!window.CHARGERX_PRODUCTS)await new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='/assets/products.js';script.onload=resolve;script.onerror=reject;document.head.append(script)});return(window.CHARGERX_PRODUCTS||[]).map((product,index)=>({name:product.name,category:product.category,category_label:product.categoryLabel,price:product.price,old_price:null,image_url:product.image,badge:product.badge||null,models:product.models||[],description:product.description||'',is_active:true,sort_order:index}))}
async function loadProducts(){adminRoot.innerHTML='<div class="admin-loading">იტვირთება…</div>';let {data,error}=await client.from('products').select('*').order('sort_order').order('id');if(error){adminRoot.innerHTML=`<div class="admin-loading">ბაზასთან დაკავშირება ვერ მოხერხდა: ${error.message}</div>`;return}if(!data.length){adminRoot.innerHTML='<div class="admin-loading">არსებული პროდუქტები ბაზაში იტვირთება…</div>';try{const seed=await fallbackCatalog();if(seed.length){const result=await client.from('products').insert(seed).select('*');if(result.error)throw result.error;data=result.data}}catch(seedError){adminRoot.innerHTML=`<div class="admin-loading">პროდუქტების სინქრონიზაცია ვერ მოხერხდა: ${seedError.message}</div>`;return}}adminRoot.innerHTML=data.map(product=>`<div class="admin-row"><img src="${catalogImage(product.id,catalogImage.sources(product)[0],true)||'/logo-mark.png'}" alt=""><div><strong>${product.name}</strong><small>${product.category_label}</small></div><span class="admin-price">${money(product.price)}</span><span class="admin-status">${product.is_active?'აქტიური':'დამალული'}</span><div class="row-actions"><button data-edit="${product.id}">შეცვლა</button><button class="danger" data-delete="${product.id}">წაშლა</button></div></div>`).join('')||'<div class="admin-loading">პროდუქტები ჯერ არ არის დამატებული.</div>'}
const modal=document.querySelector('[data-product-modal]'),productForm=document.querySelector('[data-product-form]');
const photoList = productForm?.querySelector('[data-photo-list]');
const photoError = productForm?.querySelector('[data-photo-error]');
const picker = productForm?.elements.image;
let photos = [];
let photosChanged = false;
let saving = false;

function releasePhoto(photo) {
  if (photo.file) URL.revokeObjectURL(photo.preview);
}

function closeForm() {
  photos.forEach(releasePhoto);
  photos = [];
  photoList.replaceChildren();
  modal.hidden = true;
}

function renderPhotos() {
  photoList.replaceChildren();
  photos.forEach((photo, index) => {
    const row = document.createElement('div');
    const img = document.createElement('img');
    img.src = photo.preview;
    img.alt = '';
    const label = document.createElement('strong');
    label.textContent = index === 0 ? 'მთავარი' : 'ფოტო ' + (index + 1);
    row.append(img, label);
    function control(text, title, action, disabled = false) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = text;
      button.title = title;
      button.setAttribute('aria-label', title + ' (' + (index + 1) + ')');
      button.disabled = disabled;
      button.onclick = () => {
        if (saving) return;
        action();
        photosChanged = true;
        renderPhotos();
      };
      row.append(button);
    }
    function move(to) {
      photos.splice(index, 1);
      photos.splice(to, 0, photo);
    }
    if (index) control('★', 'მთავარ ფოტოდ არჩევა', () => move(0));
    control('↑', 'ზემოთ გადატანა', () => move(index - 1), index === 0);
    control('↓', 'ქვემოთ გადატანა', () => move(index + 1), index === photos.length - 1);
    control('×', 'ფოტოს ამოღება', () => {
      photos.splice(index, 1);
      releasePhoto(photo);
    });
    photoList.append(row);
  });
}

const maxBytes = 5 * 1024 * 1024;
picker?.addEventListener('change', () => {
  const files = [...picker.files];
  picker.value = '';
  if (saving || !files.length) return;
  photoError.textContent = '';
  const rejected = [];
  for (const file of files) {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || !file.size || file.size > maxBytes) {
      rejected.push(file.name);
      continue;
    }
    if (photos.some(p => p.file?.name === file.name && p.file.size === file.size && p.file.lastModified === file.lastModified)) continue;
    photos.push({file, preview: URL.createObjectURL(file)});
    photosChanged = true;
  }
  if (rejected.length) photoError.textContent = 'ფაილი არ დაემატა (ფორმატი ან ზომა) — ' + rejected.join(', ');
  renderPhotos();
});

function openForm(product = null) {
  if (saving) return;
  editingId = product?.id || null;
  productForm.reset();
  productForm.querySelector('[data-message]').textContent = '';
  photoError.textContent = '';
  photos.forEach(releasePhoto);
  photos = product ? catalogImage.sources(product).map(url => ({
    url, preview: catalogImage(product.id, url, true)
  })) : [];
  photosChanged = false;
  renderPhotos();
  const fields = productForm.elements;
  fields.name.value = product?.name || '';
  fields.category.value = product?.category || 'accessory';
  fields.category_label.value = product?.category_label || 'აქსესუარი';
  fields.price.value = product?.price ?? '';
  fields.old_price.value = product?.old_price ?? '';
  fields.description.value = product?.description || '';
  fields.models.value = (product?.models || []).join(', ');
  fields.badge.value = product?.badge || '';
  fields.is_active.checked = product?.is_active ?? true;
  document.querySelector('[data-modal-title]').textContent = editingId ? 'პროდუქტის შეცვლა' : 'ახალი პროდუქტი';
  modal.hidden = false;
  productForm.scrollTop = 0;
}

document.querySelector('[data-new-product]')?.addEventListener('click', () => openForm());
document.querySelectorAll('[data-close-modal]').forEach(x => x.onclick = () => {
  if (!saving) closeForm();
});

async function uploadPhotos(message) {
  const bucket = client.storage.from('products');
  const urls = [];
  const uploaded = [];
  const pending = photos.filter(photo => photo.file).length;
  try {
    for (const photo of photos) {
      if (photo.url) {
        urls.push(photo.url);
        continue;
      }
      message.textContent = 'ფოტო იტვირთება… ' + (uploaded.length + 1) + ' / ' + pending;
      let stamped;
      try {
        stamped = await window.ChargerXMark.apply(photo.file);
      } catch {
        throw new Error('ფოტოს დამუშავება ვერ მოხერხდა — ' + photo.file.name);
      }
      if (stamped.size > maxBytes) throw new Error('დამუშავებული ფოტო 5 MB-ს აღემატება — ' + photo.file.name);
      const path = crypto.randomUUID() + '.' + stamped.type.split('/')[1];
      const {error} = await bucket.upload(path, stamped, {contentType: stamped.type});
      if (error) throw error;
      uploaded.push(path);
      urls.push(bucket.getPublicUrl(path).data.publicUrl);
    }
    return urls;
  } catch (error) {
    // No product write has been attempted. Only clean up this incomplete batch.
    if (uploaded.length) await bucket.remove(uploaded).catch(() => {});
    throw error;
  }
}

productForm?.addEventListener('submit', async event => {
  event.preventDefault();
  if (saving) return;
  const message = productForm.querySelector('[data-message]');
  const form = new FormData(productForm);
  const controls = [...productForm.elements].filter(field => !field.disabled);
  saving = true;
  controls.forEach(field => field.disabled = true);
  try {
    const payload = {
      name: form.get('name'), category: form.get('category'), category_label: form.get('category_label'),
      price: Number(form.get('price')), old_price: form.get('old_price') ? Number(form.get('old_price')) : null,
      description: form.get('description'), models: String(form.get('models')).split(',').map(x => x.trim()).filter(Boolean),
      badge: form.get('badge') || null, is_active: form.get('is_active') === 'on'
    };
    if (photosChanged) {
      const urls = await uploadPhotos(message);
      payload.image_url = urls[0] || null;
      payload.extra_image_urls = urls.slice(1);
      // Reuse completed uploads on a save retry, including after a lost response.
      photos.forEach((photo, index) => {
        releasePhoto(photo);
        photos[index] = {url: urls[index], preview: catalogImage(editingId, urls[index], true)};
      });
    }
    message.textContent = 'ინახება…';
    const table = client.from('products');
    const query = editingId ? table.update(payload).eq('id', editingId) : table.insert(payload);
    const {error} = await query.select('id').single();
    if (error) throw error;
    closeForm();
    loadProducts();
  } catch (error) {
    message.textContent = 'ვერ შეინახა — ' + error.message;
    renderPhotos();
  } finally {
    controls.forEach(field => field.disabled = false);
    saving = false;
  }
});
adminRoot?.addEventListener('click',async event=>{const edit=event.target.closest('[data-edit]'),remove=event.target.closest('[data-delete]');if(edit){const {data}=await client.from('products').select('*').eq('id',edit.dataset.edit).single();if(data)openForm(data)}if(remove&&confirm('ნამდვილად წავშალოთ პროდუქტი?')){await client.from('products').delete().eq('id',remove.dataset.delete);loadProducts()}});
document.querySelector('[data-sign-out]')?.addEventListener('click',async()=>{await client.auth.signOut();location.replace('/login/')});
if(adminRoot){
  const topNav=document.querySelector('.admin-top nav');
  topNav?.insertAdjacentHTML('afterbegin','<a class="admin-nav-link active" href="/admin/">პროდუქტები</a><a class="admin-nav-link" href="/admin/chargers/">დამტენები</a><a class="admin-nav-link" href="/admin/layers/">ფენები</a><a class="admin-nav-link" href="/admin/info/">ინფორმაცია</a>');
  requireAdmin().then(session=>{if(session)loadProducts()});
}
