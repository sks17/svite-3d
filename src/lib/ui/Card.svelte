<script lang="ts">
	export let className: string = '';
</script>

<div class="rounded-lg border border-gray-200 bg-white shadow-sm {className}" {...$$restProps}>
	<slot />
</div>
