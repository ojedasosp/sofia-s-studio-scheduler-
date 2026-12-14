<script lang="ts">
	import '../app.css';
	let { children } = $props();
</script>

<main class="page">{@render children()}</main>

<style>
	.page {
		max-width: 42rem;
		margin: 0 auto;
		padding: 1.5rem 1rem;
	}
</style>
