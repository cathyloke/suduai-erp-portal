import { createApp } from "vue";
import { createPinia } from "pinia";
import App from "./App.vue";
import { router } from "./router";
import { registerUnauthorizedHandler } from "./services/apiClient";
import { useAuthStore } from "./stores/auth.store";
import { useToastStore } from "./stores/toast.store";
import "./style.css";

const app = createApp(App);
const pinia = createPinia();

app.use(pinia);
app.use(router);

registerUnauthorizedHandler(() => {
  const authStore = useAuthStore(pinia);
  const toastStore = useToastStore(pinia);
  authStore.clearSession();
  toastStore.error("Session expired", "Please sign in again to continue.");
  if (router.currentRoute.value.name !== "login") {
    void router.replace({
      name: "login",
      query: { redirect: router.currentRoute.value.fullPath },
    });
  }
});

app.mount("#app");
