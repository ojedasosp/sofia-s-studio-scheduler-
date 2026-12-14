<script lang="ts">
    import { goto } from '$app/navigation';
</script>

<h1 class="title">Sofia's Studio</h1>
<div class="options">
    <button type="button" class="primary" onclick={() => goto('/book')}>Agenda</button>
    <button type="button" class="secondary" onclick={() => goto('/login')}>Acceso administradores</button>
</div>

<style>
    .options {
        margin-top: 4rem;
        display: flex;
        justify-content: space-evenly;
        gap: 1rem;
    }

    .title {
        margin-top: 70%;
        text-align: center;
    }

    .primary {
        background: var(--gold);
        border-color: var(--gold);
        color: #fff;
    }

    .primary:hover {
        background: #6f5416;
        border-color: #6f5416;
    }

    .secondary {
        background: transparent;
        border-color: var(--gold);
        color: var(--gold);
    }

    .secondary:hover {
        background: var(--gold-soft);
    }
</style>
