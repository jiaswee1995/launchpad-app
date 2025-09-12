import {Layout} from 'antd';
import React from 'react';
import {useLocation} from 'react-router-dom';
import FooterMenu from '../components/footer_menu';
import './index.css';
import TreasureBox from "../components/treasure_box";

const TabLayout: React.FC<{ children: React.ReactNode }> = ({children}) => {
    const location = useLocation();
    const isGamePage = location.pathname === '/game';

    if (isGamePage) {
        return <>{children}</>;
    }

    return (
        <Layout
            className="tab-layout"
        >
            {children}
            <FooterMenu/>
            <TreasureBox />
        </Layout>
    );
};

export default TabLayout;
