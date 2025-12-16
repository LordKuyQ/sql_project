<script setup>
import AuthForm from './components/AuthForm.vue';
</script>

<template>
  <header>
    <h1>SQL Project - Система Авторизации</h1>
  </header>

  <main>
    <AuthForm />
  </main>
</template>

<style scoped>
header {
  line-height: 1.5;
  text-align: center;
  padding: 1rem;
  background-color: #f8f9fa;
  border-bottom: 1px solid #dee2e6;
}

h1 {
  color: #2c3e50;
  margin: 0;
}

@media (min-width: 1024px) {
  header {
    display: flex;
    place-items: center;
    padding-right: calc(var(--section-gap) / 2);
  }

  header .wrapper {
    display: flex;
    place-items: flex-start;
    flex-wrap: wrap;
  }
}
</style>
