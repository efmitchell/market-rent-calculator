<?php
/**
 * Plugin Name:       RentCharter Market Rent Calculator
 * Plugin URI:        https://rentcharter.org/landlord-rent-calculator
 * Description:       A market rent calculator for homes in England. Add it to any page with the [rentcharter_rent_calculator] shortcode.
 * Version:           1.0.0
 * Requires at least: 5.8
 * Requires PHP:      7.2
 * Author:            RentCharter
 * Author URI:        https://rentcharter.org
 * License:           GPL v2 or later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       rentcharter-market-rent-calculator
 *
 * @package RentCharterMarketRentCalculator
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'MRCRC_VERSION', '1.0.0' );
define( 'MRCRC_OPTION', 'mrcrc_settings' );
define( 'MRCRC_PAGE_URL', 'https://rentcharter.org/landlord-rent-calculator' );

/**
 * The parts of the calculator a site can hide.
 *
 * @return string[]
 */
function mrcrc_hideable() {
	return array( 'baths', 'furnishing', 'condition', 'current', 'extras', 'yearly', 'range', 'chart', 'confidence', 'ons', 'method' );
}

/**
 * Saved settings, with defaults for anything not saved yet.
 *
 * @return array
 */
function mrcrc_settings() {
	$saved = get_option( MRCRC_OPTION, array() );
	return wp_parse_args(
		is_array( $saved ) ? $saved : array(),
		array(
			'theme'  => 'light',
			'accent' => '',
			'credit' => 0,
			'key'    => '',
		)
	);
}

/**
 * Registers the calculator's script. It is only added to pages that use the shortcode.
 */
function mrcrc_register_script() {
	wp_register_script(
		'mrcrc-rent-estimator',
		plugins_url( 'assets/rent-estimator.js', __FILE__ ),
		array(),
		MRCRC_VERSION,
		true
	);
}
add_action( 'wp_enqueue_scripts', 'mrcrc_register_script' );

/**
 * The [rentcharter_rent_calculator] shortcode.
 *
 * @param array|string $atts Shortcode attributes.
 * @return string
 */
function mrcrc_shortcode( $atts ) {
	$settings = mrcrc_settings();
	$defaults = array(
		'location' => '',
		'beds'     => '',
		'type'     => '',
		'theme'    => $settings['theme'],
		'accent'   => $settings['accent'],
		'title'    => '',
		'intro'    => '',
		'radius'   => '',
		'width'    => '',
		'font'     => '',
		'border'   => '',
		'details'  => '',
		'cta_text' => '',
		'cta_url'  => '',
	);
	foreach ( mrcrc_hideable() as $part ) {
		$defaults[ $part ] = '';
	}
	$a = shortcode_atts( $defaults, $atts, 'rentcharter_rent_calculator' );

	$data = array();

	$location = strtoupper( preg_replace( '/[^A-Za-z0-9 ]/', '', (string) $a['location'] ) );
	if ( '' !== $location ) {
		$data['location'] = substr( $location, 0, 10 );
	}
	if ( preg_match( '/^[0-5]$/', (string) $a['beds'] ) ) {
		$data['beds'] = $a['beds'];
	}
	if ( 'house' === $a['type'] ) {
		$data['type'] = 'house';
	}
	if ( 'dark' === $a['theme'] ) {
		$data['theme'] = 'dark';
	}
	$accent = sanitize_hex_color( $a['accent'] );
	if ( $accent ) {
		$data['accent'] = $accent;
	}
	if ( '' !== $a['title'] ) {
		$data['title'] = substr( sanitize_text_field( $a['title'] ), 0, 60 );
	}
	if ( '' !== $a['intro'] ) {
		$data['intro'] = substr( sanitize_text_field( $a['intro'] ), 0, 160 );
	}
	foreach ( array( 'radius', 'width' ) as $number ) {
		if ( '' !== $a[ $number ] && is_numeric( $a[ $number ] ) ) {
			$data[ $number ] = (string) absint( $a[ $number ] );
		}
	}
	if ( 'inherit' === $a['font'] ) {
		$data['font'] = 'inherit';
	}
	if ( 'off' === $a['border'] ) {
		$data['border'] = 'off';
	}
	if ( in_array( $a['details'], array( 'open', 'closed' ), true ) ) {
		$data['details'] = $a['details'];
	}
	foreach ( mrcrc_hideable() as $part ) {
		if ( 'off' === $a[ $part ] ) {
			$data[ $part ] = 'off';
		}
	}
	$cta_url = esc_url_raw( $a['cta_url'], array( 'http', 'https' ) );
	if ( '' !== $a['cta_text'] && $cta_url ) {
		$data['cta-text'] = substr( sanitize_text_field( $a['cta_text'] ), 0, 40 );
		$data['cta-url']  = $cta_url;
	}
	if ( preg_match( '/^rk_[a-f0-9]{32}$/', (string) $settings['key'] ) ) {
		$data['key'] = $settings['key'];
	}
	if ( empty( $settings['credit'] ) ) {
		$data['credit'] = 'off';
	}

	wp_enqueue_script( 'mrcrc-rent-estimator' );

	$html = '<div data-rent-estimator';
	foreach ( $data as $name => $value ) {
		$html .= ' data-' . esc_attr( $name ) . '="' . esc_attr( $value ) . '"';
	}
	$html .= '>';
	if ( ! empty( $settings['credit'] ) ) {
		$html .= '<a href="' . esc_url( MRCRC_PAGE_URL ) . '">' . esc_html__( 'Market rent calculator by RentCharter', 'rentcharter-market-rent-calculator' ) . '</a>';
	}
	$html .= '</div>';

	return $html;
}
add_shortcode( 'rentcharter_rent_calculator', 'mrcrc_shortcode' );

/**
 * Registers the setting and cleans what is saved.
 */
function mrcrc_register_settings() {
	register_setting(
		'mrcrc',
		MRCRC_OPTION,
		array(
			'type'              => 'array',
			'sanitize_callback' => 'mrcrc_sanitize_settings',
			'default'           => array(),
		)
	);
}
add_action( 'admin_init', 'mrcrc_register_settings' );

/**
 * Cleans the settings form before it is saved.
 *
 * @param mixed $input Submitted values.
 * @return array
 */
function mrcrc_sanitize_settings( $input ) {
	$input  = is_array( $input ) ? $input : array();
	$accent = isset( $input['accent'] ) ? sanitize_hex_color( $input['accent'] ) : '';
	$key    = isset( $input['key'] ) ? strtolower( trim( sanitize_text_field( $input['key'] ) ) ) : '';

	if ( '' !== $key && ! preg_match( '/^rk_[a-f0-9]{32}$/', $key ) ) {
		add_settings_error( MRCRC_OPTION, 'mrcrc_key', __( 'That service key does not look right. It starts with rk_ and has 32 more characters.', 'rentcharter-market-rent-calculator' ) );
		$key = '';
	}

	return array(
		'theme'  => ( isset( $input['theme'] ) && 'dark' === $input['theme'] ) ? 'dark' : 'light',
		'accent' => $accent ? $accent : '',
		'credit' => empty( $input['credit'] ) ? 0 : 1,
		'key'    => $key,
	);
}

/**
 * Adds the settings page under Settings.
 */
function mrcrc_add_settings_page() {
	add_options_page(
		__( 'Market Rent Calculator', 'rentcharter-market-rent-calculator' ),
		__( 'Market Rent Calculator', 'rentcharter-market-rent-calculator' ),
		'manage_options',
		'mrcrc',
		'mrcrc_render_settings_page'
	);
}
add_action( 'admin_menu', 'mrcrc_add_settings_page' );

/**
 * Adds a Settings link on the Plugins screen.
 *
 * @param string[] $links Existing links.
 * @return string[]
 */
function mrcrc_action_links( $links ) {
	array_unshift( $links, '<a href="' . esc_url( admin_url( 'options-general.php?page=mrcrc' ) ) . '">' . esc_html__( 'Settings', 'rentcharter-market-rent-calculator' ) . '</a>' );
	return $links;
}
add_filter( 'plugin_action_links_' . plugin_basename( __FILE__ ), 'mrcrc_action_links' );

/**
 * The settings page.
 */
function mrcrc_render_settings_page() {
	if ( ! current_user_can( 'manage_options' ) ) {
		return;
	}
	$s = mrcrc_settings();
	?>
	<div class="wrap">
		<h1><?php esc_html_e( 'Market Rent Calculator', 'rentcharter-market-rent-calculator' ); ?></h1>

		<h2><?php esc_html_e( 'Add the calculator to a page', 'rentcharter-market-rent-calculator' ); ?></h2>
		<p><?php esc_html_e( 'Put this shortcode where the calculator should appear:', 'rentcharter-market-rent-calculator' ); ?></p>
		<p><code>[rentcharter_rent_calculator]</code></p>
		<p><?php esc_html_e( 'To start with a postcode, bedrooms or property type already filled in:', 'rentcharter-market-rent-calculator' ); ?></p>
		<p><code>[rentcharter_rent_calculator location="E17" beds="3" type="house"]</code></p>
		<p><?php esc_html_e( 'The calculator covers homes in England. Its result is an estimate from advertised asking rents, not a valuation or legal advice.', 'rentcharter-market-rent-calculator' ); ?></p>

		<form method="post" action="options.php">
			<?php settings_fields( 'mrcrc' ); ?>
			<h2><?php esc_html_e( 'Settings', 'rentcharter-market-rent-calculator' ); ?></h2>
			<table class="form-table" role="presentation">
				<tr>
					<th scope="row"><label for="mrcrc-theme"><?php esc_html_e( 'Colour scheme', 'rentcharter-market-rent-calculator' ); ?></label></th>
					<td>
						<select id="mrcrc-theme" name="<?php echo esc_attr( MRCRC_OPTION ); ?>[theme]">
							<option value="light" <?php selected( $s['theme'], 'light' ); ?>><?php esc_html_e( 'Light', 'rentcharter-market-rent-calculator' ); ?></option>
							<option value="dark" <?php selected( $s['theme'], 'dark' ); ?>><?php esc_html_e( 'Dark', 'rentcharter-market-rent-calculator' ); ?></option>
						</select>
					</td>
				</tr>
				<tr>
					<th scope="row"><label for="mrcrc-accent"><?php esc_html_e( 'Accent colour', 'rentcharter-market-rent-calculator' ); ?></label></th>
					<td>
						<input id="mrcrc-accent" type="text" class="regular-text" name="<?php echo esc_attr( MRCRC_OPTION ); ?>[accent]" value="<?php echo esc_attr( $s['accent'] ); ?>" placeholder="#2f6df6">
						<p class="description"><?php esc_html_e( 'A colour code such as #2f6df6. Leave blank for the standard blue.', 'rentcharter-market-rent-calculator' ); ?></p>
					</td>
				</tr>
				<tr>
					<th scope="row"><?php esc_html_e( 'Credit link', 'rentcharter-market-rent-calculator' ); ?></th>
					<td>
						<label>
							<input type="checkbox" name="<?php echo esc_attr( MRCRC_OPTION ); ?>[credit]" value="1" <?php checked( ! empty( $s['credit'] ) ); ?>>
							<?php esc_html_e( 'Show "Market rent calculator by RentCharter" under the calculator, with a link to rentcharter.org', 'rentcharter-market-rent-calculator' ); ?>
						</label>
						<p class="description"><?php esc_html_e( 'The calculator and its rent data are free. The link is how we ask to be credited, and we are grateful to sites that turn it on.', 'rentcharter-market-rent-calculator' ); ?></p>
					</td>
				</tr>
				<tr>
					<th scope="row"><label for="mrcrc-key"><?php esc_html_e( 'RentCharter service key', 'rentcharter-market-rent-calculator' ); ?></label></th>
					<td>
						<input id="mrcrc-key" type="text" class="regular-text code" name="<?php echo esc_attr( MRCRC_OPTION ); ?>[key]" value="<?php echo esc_attr( $s['key'] ); ?>" autocomplete="off">
						<p class="description">
							<?php esc_html_e( 'Optional. Everything in this plugin is free and no part of it is locked. This key only identifies a paid subscription to the rentcharter.org service: it is sent to the service with each lookup, and the service then also returns the range of rents the First-tier Tribunal has set for similar homes nearby.', 'rentcharter-market-rent-calculator' ); ?>
							<a href="<?php echo esc_url( MRCRC_PAGE_URL . '#premium' ); ?>" target="_blank" rel="noopener"><?php esc_html_e( 'Get a key', 'rentcharter-market-rent-calculator' ); ?></a>
						</p>
					</td>
				</tr>
			</table>
			<?php submit_button(); ?>
		</form>
	</div>
	<?php
}
