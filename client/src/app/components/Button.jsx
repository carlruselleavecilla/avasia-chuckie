const variants = {
    primary: 'bg-primary text-background hover:bg-primary-hover',
    error: 'bg-error text-background hover:bg-error-hover',
    outline: 'bg-transparent border-border border hover:text-accent hover:border-accent',
    text: 'hover:bg-primary-hover',
};

const Button = ({ className = '', variant = 'primary', children, ...props }) => {
    return (
        <button className={`cursor-pointer rounded-md px-4 py-2 font-medium transition ${variants[variant]} ${className}`} {...props}>
            {children}
        </button>
    );
};

export default Button;
