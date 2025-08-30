<?php
/**
 * Template part for displaying the site footer
 */
?>

<div class="container">
    <div class="footer-content">
        <div class="footer-info">
            <p>&copy; <?php echo date('Y'); ?> <?php bloginfo('name'); ?>. <?php _e('All rights reserved.', '{{THEME_SLUG}}'); ?></p>
        </div>
        
        <div class="footer-credits">
            <p><?php printf(__('Powered by %s', '{{THEME_SLUG}}'), '<a href="https://wordpress.org/">WordPress</a>'); ?></p>
        </div>
    </div>
</div>
