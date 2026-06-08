import React from 'react';

const Layout = ({ title, children }) => {
    return (
        <div className="card">
            <div className="card-header">
                <h2>{title}</h2>
            </div>
            {children}
        </div>
    );
};

export default Layout;