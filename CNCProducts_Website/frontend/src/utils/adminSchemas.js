export const adminNavigation = [
  { key: 'pages', label: 'Pages', adminOnly: true },
  { key: 'services', label: 'Services' },
  { key: 'categories', label: 'Categories' },
  { key: 'blog-posts', label: 'Blog Posts' },
  { key: 'portfolio-items', label: 'Portfolio' },
  { key: 'clients', label: 'Clients' },
  { key: 'customers', label: 'Customers' },
  { key: 'contact-types', label: 'Contact Types', adminOnly: true },
  { key: 'qa', label: 'Q&A' },
  { key: 'contact-submissions', label: 'Contact Submissions' },
  { key: 'contacts', label: 'Contacts', adminOnly: true },
  { key: 'system-settings', label: 'System Settings', adminOnly: true },
  { key: 'users', label: 'Users', adminOnly: true },
];

export const adminOnlyResources = new Set(['pages', 'contact-types', 'contacts', 'users', 'system-settings']);

export const adminSchemas = {
  pages: {
    title: 'Pages',
    endpoint: 'pages',
    adminOnly: true,
    searchFields: ['title', 'slug', 'navigationSection'],
    listFilter: {
      field: 'navigationSection',
      options: [
        { value: 'NONE', label: 'NONE' },
        { value: 'COMPANY', label: 'COMPANY' },
        { value: 'WORK', label: 'WORK' },
      ],
    },
    fields: [
      { name: 'title', label: 'Title', type: 'text' },
      { name: 'slug', label: 'Slug', type: 'text' },
      {
        name: 'navigationSection',
        label: 'Navigation Section',
        type: 'select',
        options: [
          { value: 'NONE', label: 'NONE' },
          { value: 'COMPANY', label: 'COMPANY' },
          { value: 'WORK', label: 'WORK' },
        ],
      },
      {
        name: 'showInNavigation',
        label: 'Show In Navigation',
        type: 'select',
        options: [
          { value: 'true', label: 'YES' },
          { value: 'false', label: 'NO' },
        ],
      },
      { name: 'navigationOrder', label: 'Navigation Order', type: 'number' },
      { name: 'heroImageUrl', label: 'Hero Image', type: 'image' },
      { name: 'metaTitle', label: 'Meta Title', type: 'text' },
      { name: 'metaDescription', label: 'Meta Description', type: 'textarea' },
      { name: 'content', label: 'Content', type: 'textarea' },
    ],
    deserialize: (item) => ({
      ...item,
      navigationSection: item.navigationSection || 'NONE',
      showInNavigation: String(Boolean(item.showInNavigation)),
      navigationOrder: item.navigationOrder ?? 0,
    }),
    serialize: (form) => ({
      ...form,
      showInNavigation: String(form.showInNavigation) === 'true',
      navigationOrder: Number(form.navigationOrder || 0),
      navigationSection: form.navigationSection || 'NONE',
    }),
  },
  services: {
    title: 'Services',
    endpoint: 'services',
    searchFields: ['title', 'slug'],
    fields: [
      { name: 'title', label: 'Title', type: 'text' },
      { name: 'slug', label: 'Slug', type: 'text' },
      {
        name: 'showInNavigation',
        label: 'Show In Navigation',
        type: 'select',
        options: [
          { value: 'true', label: 'YES' },
          { value: 'false', label: 'NO' },
        ],
      },
      { name: 'navigationOrder', label: 'Navigation Order', type: 'number' },
      { name: 'imageUrl', label: 'Image', type: 'image' },
      { name: 'shortDescription', label: 'Short Description', type: 'textarea' },
      { name: 'description', label: 'Description', type: 'textarea' },
      { name: 'metaTitle', label: 'Meta Title', type: 'text' },
      { name: 'metaDescription', label: 'Meta Description', type: 'textarea' },
    ],
    deserialize: (item) => ({
      ...item,
      showInNavigation: String(Boolean(item.showInNavigation)),
      navigationOrder: item.navigationOrder ?? 0,
    }),
    serialize: (form) => ({
      ...form,
      showInNavigation: String(form.showInNavigation) === 'true',
      navigationOrder: Number(form.navigationOrder || 0),
    }),
  },
  categories: {
    title: 'Categories',
    endpoint: 'categories',
    fields: [
      { name: 'name', label: 'Name', type: 'text' },
      { name: 'slug', label: 'Slug', type: 'text' },
    ],
  },
  'blog-posts': {
    title: 'Blog Posts',
    endpoint: 'blog-posts',
    paginated: true,
    fields: [
      { name: 'title', label: 'Title', type: 'text' },
      { name: 'slug', label: 'Slug', type: 'text' },
      { name: 'coverImageUrl', label: 'Cover Image', type: 'image' },
      { name: 'metaTitle', label: 'Meta Title', type: 'text' },
      { name: 'metaDescription', label: 'Meta Description', type: 'textarea' },
      { name: 'excerpt', label: 'Excerpt', type: 'textarea' },
      { name: 'content', label: 'Content', type: 'textarea' },
      { name: 'publishedAt', label: 'Published At', type: 'datetime-local' },
      { name: 'categoryId', label: 'Category', type: 'select', optionsSource: 'categories' },
    ],
    deserialize: (item) => ({
      ...item,
      publishedAt: item.publishedAt ? item.publishedAt.slice(0, 16) : '',
      categoryId: item.categoryId ? String(item.categoryId) : '',
    }),
    serialize: (form) => ({
      ...form,
      categoryId: Number(form.categoryId),
      publishedAt: new Date(form.publishedAt).toISOString(),
    }),
  },
  'portfolio-items': {
    title: 'Portfolio',
    endpoint: 'portfolio-items',
    paginated: true,
    fields: [
      { name: 'title', label: 'Title', type: 'text' },
      { name: 'slug', label: 'Slug', type: 'text' },
      { name: 'coverImageUrl', label: 'Cover Image', type: 'image' },
      { name: 'metaTitle', label: 'Meta Title', type: 'text' },
      { name: 'metaDescription', label: 'Meta Description', type: 'textarea' },
      { name: 'challengeSummary', label: 'Challenge Summary', type: 'textarea' },
      { name: 'solutionSummary', label: 'Solution Summary', type: 'textarea' },
      { name: 'description', label: 'Description', type: 'textarea' },
      { name: 'imagesJson', label: 'Images JSON', type: 'textarea', helper: 'Use JSON: [{"imageUrl":"/uploads/example.jpg","altText":"Example"}]' },
    ],
    deserialize: (item) => ({
      ...item,
      imagesJson: JSON.stringify(item.images || [], null, 2),
    }),
    serialize: (form) => ({
      title: form.title,
      slug: form.slug,
      coverImageUrl: form.coverImageUrl,
      metaTitle: form.metaTitle,
      metaDescription: form.metaDescription,
      challengeSummary: form.challengeSummary,
      solutionSummary: form.solutionSummary,
      description: form.description,
      images: form.imagesJson ? JSON.parse(form.imagesJson) : [],
    }),
  },
  clients: {
    title: 'Clients',
    endpoint: 'clients',
    fields: [
      { name: 'name', label: 'Name', type: 'text' },
      { name: 'slug', label: 'Slug', type: 'text' },
      { name: 'logoUrl', label: 'Logo', type: 'image' },
      { name: 'websiteUrl', label: 'Website URL', type: 'text' },
      { name: 'summary', label: 'Summary', type: 'textarea' },
    ],
  },
  customers: {
    title: 'Customers',
    endpoint: 'customers',
    searchFields: ['name', 'email', 'company', 'phone'],
    fields: [
      { name: 'name', label: 'Name', type: 'text' },
      { name: 'email', label: 'Email', type: 'text' },
      { name: 'company', label: 'Company', type: 'text' },
      { name: 'phone', label: 'Phone', type: 'text' },
    ],
  },
  'contact-types': {
    title: 'Contact Types',
    endpoint: 'contact-types',
    adminOnly: true,
    searchFields: ['name', 'code', 'description'],
    fields: [
      { name: 'name', label: 'Name', type: 'text' },
      { name: 'code', label: 'Code', type: 'text', helper: 'Use uppercase letters, digits, and underscores (e.g. SERVICE_REQUEST).' },
      { name: 'description', label: 'Description', type: 'textarea' },
      {
        name: 'active',
        label: 'Active',
        type: 'select',
        options: [
          { value: 'true', label: 'YES' },
          { value: 'false', label: 'NO' },
        ],
      },
      { name: 'displayOrder', label: 'Display Order', type: 'number' },
    ],
    deserialize: (item) => ({
      ...item,
      active: String(item.active !== false),
      displayOrder: item.displayOrder ?? 0,
    }),
    serialize: (form) => ({
      ...form,
      code: String(form.code || '').trim().toUpperCase(),
      active: String(form.active) === 'true',
      displayOrder: Number(form.displayOrder || 0),
    }),
  },
  qa: {
    title: 'Q&A',
    endpoint: 'qa',
    fields: [
      { name: 'question', label: 'Question', type: 'text' },
      { name: 'answer', label: 'Answer', type: 'textarea' },
      { name: 'displayOrder', label: 'Display Order', type: 'number' },
    ],
  },
  contacts: {
    title: 'Contacts',
    endpoint: 'contacts',
    adminOnly: true,
    noActiveToggle: true,
    fields: [
      { name: 'email', label: 'Email', type: 'text' },
      { name: 'phone', label: 'Phone', type: 'text' },
      { name: 'address', label: 'Address', type: 'text' },
      { name: 'workingHours', label: 'Working Hours', type: 'text' },
      { name: 'mapEmbedUrl', label: 'Map Embed URL', type: 'text' },
    ],
  },
  users: {
    title: 'Users',
    endpoint: 'users',
    adminOnly: true,
    noActiveToggle: true,
    searchFields: ['username', 'role'],
    listFilter: {
      field: 'role',
      options: [
        { value: 'ADMIN', label: 'ADMIN' },
        { value: 'EDITOR', label: 'EDITOR' },
      ],
    },
    fields: [
      { name: 'username', label: 'Username', type: 'text' },
      { name: 'password', label: 'Password', type: 'password' },
      {
        name: 'role',
        label: 'Role',
        type: 'select',
        options: [
          { value: 'ADMIN', label: 'ADMIN' },
          { value: 'EDITOR', label: 'EDITOR' },
        ],
      },
    ],
  },
};

export function getInitialForm(schema) {
  return schema.fields.reduce((accumulator, field) => {
    accumulator[field.name] = '';
    return accumulator;
  }, {});
}
