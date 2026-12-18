const styles = ["offer", "copy", "visual", "controls"];

export function FloristStyles() {
    return (
        <>
            {styles.map(name => (
                <link key={name} rel="stylesheet" href={`/assets/banner/florist/banner.${name}.css`} precedence="banner-florist" />
            ))}
        </>
    );
}
