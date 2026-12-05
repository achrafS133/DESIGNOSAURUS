// Approved native elements and semantic classes. The compiler may not invent tags or utilities.

export const registry = Object.freeze({
  page: Object.freeze({
    tag: "main",
    className: "bg-surface-page text-text-primary p-content font-body"
  }),
  section: Object.freeze({
    tag: "section",
    className: "bg-surface-card rounded-card p-content"
  }),
  heading: Object.freeze({
    page: "h1",
    region: "h2",
    className: "text-text-primary"
  }),
  text: Object.freeze({
    tag: "p"
  }),
  form: Object.freeze({
    tag: "form"
  }),
  field: Object.freeze({
    labelTag: "label",
    inputTag: "input",
    className: "bg-surface-page text-text-primary",
    controls: Object.freeze({
      email: Object.freeze({ type: "email", label: "Email" }),
      password: Object.freeze({ type: "password", label: "Password" }),
      text: Object.freeze({ type: "text", label: "Name" }),
      search: Object.freeze({ type: "search", label: "Search" })
    })
  }),
  button: Object.freeze({
    tag: "button",
    className: "bg-action-primary text-text-on-accent rounded-card p-content"
  }),
  list: Object.freeze({
    tag: "ul",
    itemTag: "li"
  })
});
