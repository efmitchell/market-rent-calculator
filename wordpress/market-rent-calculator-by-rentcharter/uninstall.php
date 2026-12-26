<?php
/**
 * Removes the plugin's saved settings when it is deleted.
 *
 * @package MarketRentCalculatorByRentCharter
 */

if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
	exit;
}

delete_option( 'mrcrc_settings' );
