import { TouchableOpacity, View } from 'react-native';
import React from 'react';
import getImgByName from '../assets/imgs/getImgByName';
import FastImage from 'react-native-fast-image';
import { TOP_BAR_COMPONENT } from '../screens/registerScreens';
import { GRAY_2, LIGHT_GRAY, AVATAR_ENABLE_COLOR } from '../appConstants';
import { UserInterface } from '../network/data/UserInterface';

const img = getImgByName('logo_no_bg');

export function TopBarComponent(props: any): JSX.Element {
    const backBtn = props.onPress ? (
        <View
            style={{
                position: 'absolute',
                left: 16
            }}>
            <TouchableOpacity
                onPress={() => props.onPress()}
                // @ts-ignore
                style={styles.imgBack}>
                <FastImage
                    source={getImgByName('left_arrow')}
                    style={{ flex: 1 }}
                    resizeMode={FastImage.resizeMode.contain}
                />
            </TouchableOpacity>
        </View>
    ) : null;
    let profileBtn = null;
    if (props.onProfilePress) {
        const placeholder = getImgByName('ic_profile_picture');
        let source = {};
        let user: UserInterface = props.user;
        if (user.photoUrl) {
            source = {
                uri: user.photoUrl,
                priority: FastImage.priority.high
            };
        } else {
            source = placeholder;
        }
        profileBtn = (
            <View
                style={{
                    position: 'absolute',
                    right: 16
                }}>
                <TouchableOpacity
                    // eslint-disable-next-line react/jsx-sort-props
                    onPress={() => props.onProfilePress()}
                    // @ts-ignore
                    style={styles.imgBack}>
                    <FastImage
                        source={source}
                        style={[
                            styles.profileImg,
                            user.isMidwife && {
                                borderWidth: 4,
                                borderColor: props.isOnline
                                    ? AVATAR_ENABLE_COLOR
                                    : LIGHT_GRAY
                            }
                        ]}
                        resizeMode={FastImage.resizeMode.cover}
                    />
                </TouchableOpacity>
            </View>
        );
    }
    return (
        <View
            key={TOP_BAR_COMPONENT}
            // @ts-ignore
            style={styles.container}>
            {props.logo !== false && (
                <FastImage
                    source={img}
                    // @ts-ignore
                    style={styles.img}
                    resizeMode={FastImage.resizeMode.stretch}
                />
            )}
            {backBtn}
            {profileBtn}
        </View>
    );
}

const styles = {
    container: {
        flex: 1,
        alignSelf: 'center',
        justifyContent: 'center',
        alignItems: 'center',
        width: '100%',
        height: '100%'
    },
    img: {
        height: 35,
        width: 35,
        alignSelf: 'center'
    },
    profileImg: {
        height: 34,
        width: 34,
        borderRadius: 17,
        backgroundColor: GRAY_2,
        alignSelf: 'center',
        bottom: 5
    },
    imgBack: {
        height: 22,
        width: 40
    }
};
