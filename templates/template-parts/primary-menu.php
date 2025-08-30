<?php
/**
 * Template part for displaying the primary menu
 */
?>

<nav id="site-navigation" class="main-navigation">
    <button class="menu-toggle" aria-controls="primary-menu" aria-expanded="false">
        <span class="menu-toggle-text"><?php _e('Menu', '{{THEME_SLUG}}'); ?></span>
        <span class="hamburger">
            <span></span>
            <span></span>
            <span></span>
        </span>
    </button>
    
    <?php
    wp_nav_menu(array(
        'theme_location' => 'primary',
        'menu_id'        => 'primary-menu',
        'container'      => 'div',
        'container_class' => 'menu-container',
        'menu_class'     => 'menu',
    ));
    ?>
</nav>
