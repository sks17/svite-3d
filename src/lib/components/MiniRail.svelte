<script lang="ts">
	import { onMount } from 'svelte';
	
	let isExpanded = false;
	let prefersReducedMotion = false;
	
	onMount(() => {
		prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	});
	
	function toggleExpanded() {
		isExpanded = !isExpanded;
	}
	
	// Accessibility button data (placeholder functionality)
	const accessibilityButtons = [
		{ id: 'contrast', label: 'High Contrast Mode', icon: '🔆' },
		{ id: 'font', label: 'Font Size', icon: '🔤' },
		{ id: 'navigation', label: 'Navigation Help', icon: '🧭' },
		{ id: 'feedback', label: 'Accessibility Feedback', icon: '💬' }
	];
</script>

<!-- Mini-rail container -->
<div 
	class="mini-rail"
	class:expanded={isExpanded}
	role="complementary"
	aria-label="Accessibility controls"
>
	<!-- Logo -->
	<div class="logo-section" role="banner">
		<button 
			class="logo-button"
			on:click={toggleExpanded}
			aria-label="Toggle accessibility controls"
			aria-expanded={isExpanded}
		>
			<span class="logo">📊</span>
		</button>
	</div>
	
	<!-- Accessibility buttons (shown when expanded) -->
	{#if isExpanded}
		<div class="accessibility-buttons" role="group">
			{#each accessibilityButtons as button}
				<button
					class="accessibility-button"
					aria-label={button.label}
					title={button.label}
					on:focus
					on:blur
				>
					<span class="button-icon" aria-hidden="true">{button.icon}</span>
				</button>
			{/each}
		</div>
	{/if}
</div>

<style>
	.mini-rail {
		position: fixed;
		top: 16px;
		left: 16px;
		z-index: 1000;
		background: rgba(255, 255, 255, 0.95);
		backdrop-filter: blur(8px);
		border: 1px solid rgba(0, 0, 0, 0.1);
		border-radius: 12px;
		box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
		transition: all 0.3s ease;
		overflow: hidden;
	}
	
	.mini-rail.expanded {
		border-radius: 16px;
	}
	
	.logo-section {
		padding: 8px;
	}
	
	.logo-button {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 40px;
		height: 40px;
		background: #f8f9fa;
		border: 1px solid rgba(0, 0, 0, 0.1);
		border-radius: 8px;
		cursor: pointer;
		transition: all 0.2s ease;
	}
	
	.logo-button:hover {
		background: #e9ecef;
		transform: scale(1.05);
	}
	
	.logo-button:focus {
		outline: 2px solid #007bff;
		outline-offset: 2px;
	}
	
	.logo {
		font-size: 20px;
		line-height: 1;
	}
	
	.accessibility-buttons {
		display: flex;
		flex-direction: column;
		gap: 4px;
		padding: 0 8px 8px 8px;
	}
	
	.accessibility-button {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 40px;
		height: 40px;
		background: transparent;
		border: 1px solid rgba(0, 0, 0, 0.1);
		border-radius: 8px;
		cursor: pointer;
		transition: all 0.2s ease;
	}
	
	.accessibility-button:hover {
		background: #f8f9fa;
		border-color: rgba(0, 0, 0, 0.2);
	}
	
	.accessibility-button:focus {
		outline: 2px solid #007bff;
		outline-offset: 2px;
		background: #f8f9fa;
	}
	
	.button-icon {
		font-size: 16px;
		line-height: 1;
	}
	
	/* Reduced motion support */
	:global(.prefers-reduced-motion *) {
		transition: none !important;
		animation: none !important;
	}
</style>
